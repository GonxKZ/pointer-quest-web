import { readFileSync, readdirSync } from 'fs';
import path from 'path';
import { inflateSync } from 'zlib';
import ts from 'typescript';
import { drawable } from '../sceneFont';

const src = path.resolve('src');
const files = [
  ...readdirSync(path.join(src, 'lessons'))
    .filter((name) => /^Lesson\d+_.*\.tsx$/.test(name))
    .map((name) => `lessons/${name}`),
  '3d/MemoryVisualizer3D.tsx',
];

/** The characters that a WOFF file can draw, read from its `cmap` table. */
function charactersOf(woff: Buffer): Set<string> {
  const directory = Array.from({ length: woff.readUInt16BE(12) }, (_, i) => 44 + i * 20);
  const entry = directory.find((at) => woff.toString('latin1', at, at + 4) === 'cmap')!;
  const [start, packed, unpacked] = [4, 8, 12].map((field) => woff.readUInt32BE(entry + field));
  const table = woff.subarray(start, start + packed);
  const cmap = packed < unpacked ? inflateSync(table) : table;

  const found = new Set<string>();
  for (let i = 0; i < cmap.readUInt16BE(2); i++) {
    const at = cmap.readUInt32BE(4 + i * 8 + 4);
    if (cmap.readUInt16BE(at) !== 12) continue; // Format 12 lists every range, also beyond U+FFFF
    for (let group = 0; group < cmap.readUInt32BE(at + 12); group++) {
      const [first, last] = [0, 4].map((field) => cmap.readUInt32BE(at + 16 + group * 12 + field));
      for (let code = first; code <= last; code++) found.add(String.fromCodePoint(code));
    }
  }
  return found;
}

/**
 * What the 3D texts of a file can show. They print data, as in `{state.message}`, so this follows
 * each name to every value that the file gives it. That finds a little more than what is shown.
 */
function readTexts(file: string) {
  const variables = new Map<string, ts.Node[]>();
  const fields = new Map<string, ts.Node[]>();
  const give = (names: typeof fields, name: string, value?: ts.Node) =>
    value && names.set(name, [...(names.get(name) ?? []), value]);
  const elements: ts.JsxElement[] = [];

  const read = (node: ts.Node): void => {
    if (ts.isPropertyAssignment(node) || ts.isBindingElement(node) || ts.isJsxAttribute(node))
      give(fields, node.name.getText(), node.initializer);
    else if (ts.isFunctionDeclaration(node) && node.name)
      give(variables, node.name.text, node.body);
    else if (ts.isVariableDeclaration(node)) {
      const state = ts.isArrayBindingPattern(node.name) && node.name.elements[0];
      give(variables, (state || node.name).getText(), node.initializer);
    } else if (ts.isCallExpression(node)) {
      const [argument] = node.arguments;
      const setter = /^set([A-Z])(\w*)$/.exec(node.expression.getText());
      if (setter) give(variables, setter[1].toLowerCase() + setter[2], argument);
      // In names.map((name) => …), each name comes from the list
      else if (
        ts.isPropertyAccessExpression(node.expression) &&
        argument &&
        ts.isArrowFunction(argument)
      )
        for (const parameter of argument.parameters)
          give(variables, parameter.name.getText(), node.expression.expression);
    } else if (ts.isJsxElement(node) && node.openingElement.tagName.getText() === 'Text')
      elements.push(node);
    ts.forEachChild(node, read);
  };
  const code = readFileSync(path.join(src, file), 'utf8');
  read(ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX));

  const texts: string[] = [];
  const followed = new Set<ts.Node>();
  const collect = (node: ts.Node): void => {
    if (followed.has(node) || ts.isTypeNode(node)) return;
    followed.add(node);
    if (ts.isStringLiteralLike(node) || ts.isJsxText(node) || ts.isTemplateLiteralToken(node))
      texts.push(node.text);
    else if (ts.isIdentifier(node))
      (variables.get(node.text) ?? fields.get(node.text))?.forEach(collect);
    else if (ts.isPropertyAccessExpression(node)) fields.get(node.name.text)?.forEach(collect);
    else if (ts.isPropertyAssignment(node)) collect(node.initializer);
    else ts.forEachChild(node, collect);
  };
  elements.forEach((element) => element.children.forEach(collect));
  return { file, texts, tags: elements.map((element) => element.openingElement.getText()) };
}

describe('the font of the 3D scenes', () => {
  const available = charactersOf(readFileSync(path.join(src, 'assets/fonts/Inter-Regular.woff')));
  const scenes = files.map(readTexts);

  it('has every character that a 3D text can show', () => {
    const missing = scenes.flatMap(({ file, texts }) =>
      texts.flatMap((text) =>
        [...text]
          .filter((character) => !/\s/.test(character) && !available.has(character))
          .map((character) => `${file}: ${character} in "${text.trim()}"`),
      ),
    );
    expect(missing).toEqual([]);
  });

  it('has whatever is left of a typed text', () => {
    const allowed = Array.from({ length: 0x20000 }, (_, code) => String.fromCodePoint(code)).filter(
      (character) => drawable(character) === character,
    );
    expect(allowed.filter((character) => !available.has(character))).toEqual([]);
    expect(drawable('año.txt')).toBe('año.txt');
    expect(drawable('日本🔒.txt')).toBe('□□□.txt');
  });

  it('is the only one, because no 3D text asks for another file', () => {
    const others = scenes.flatMap(({ file, tags }) =>
      tags.filter((tag) => /\bfont=/.test(tag)).map((tag) => `${file}: ${tag}`),
    );
    expect(others).toEqual([]);
  });
});
