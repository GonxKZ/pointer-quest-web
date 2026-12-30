import ts from 'typescript';

// A line that ends like a C++ statement, a comment line, or a name that only C++ has.
const CPP_LINE = /[;{}][ \t]*(?:\/\/.*)?$|^\s*\/\/|std::|#include/m;
const SEVERAL_LINES = /\S.*\n\s*\S/;

/**
 * Finds the C++ examples of a lesson in the TypeScript files that hold them.
 *
 * `lines[i]` is the line of the file where line `i + 1` of the example starts. They do not always
 * advance together: some examples are written in one line, with `\n` between statements.
 *
 * @param {{ file: string, source: string }[]} sources
 * @returns {{ name: string, file: string, text: string, lines: number[] }[]}
 */
export function findFragments(sources) {
  const used = new Map();
  return sources.flatMap(({ file, source }) => {
    const root = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
    const fragments = [];
    visit(root, (node, [text, translated]) => {
      if (!isExample(text)) return;
      const name = numbered(nameOf(node), used);
      fragments.push({ name, file, ...text });
      if (translated.text !== text.text) {
        fragments.push({ name: `${name}-translated`, file, ...translated });
      }
    });
    return fragments;
  });
}

function isExample({ text }) {
  return SEVERAL_LINES.test(text) && CPP_LINE.test(text);
}

function visit(node, report) {
  if (isStyle(node)) return;
  if (isString(node) || isLines(node)) {
    const raw = isRaw(node.parent);
    report(
      node,
      [false, true].map((translated) => textOf(node, { raw, translated })),
    );
  }
  if (!isLines(node)) ts.forEachChild(node, (child) => visit(child, report));
}

function isString(node) {
  return ts.isStringLiteralLike(node) || ts.isTemplateExpression(node);
}

/** `['int a;', 'int b;'].join('\n')` */
function isLines(node) {
  return (
    ts.isCallExpression(node) &&
    ts.isPropertyAccessExpression(node.expression) &&
    node.expression.name.text === 'join' &&
    ts.isArrayLiteralExpression(node.expression.expression) &&
    node.arguments[0]?.text === '\n'
  );
}

/** `language === 'en' ? 'Free it' : 'Libéralo'` */
function isTranslation(node) {
  return (
    ts.isConditionalExpression(node) &&
    /lang/i.test(node.condition.getText()) &&
    [node.whenTrue, node.whenFalse].every(isString)
  );
}

function isStyle(node) {
  return (
    (ts.isTaggedTemplateExpression(node) && !isRaw(node)) ||
    (ts.isJsxElement(node) && node.openingElement.tagName.getText() === 'style')
  );
}

function isRaw(node) {
  return ts.isTaggedTemplateExpression(node) && node.tag.getText() === 'String.raw';
}

/**
 * The text of a node and the line of the file where each of its lines starts. In a `raw` text,
 * `\n` is not a new line.
 */
function textOf(node, options) {
  const start = isLines(node) ? node.expression.expression.elements[0] : node;
  const result = { text: '', lines: [lineOf(start ?? node)] };
  write(node, options, result);
  return result;
}

function write(node, options, result) {
  if (isLines(node)) {
    node.expression.expression.elements.forEach((element, index) => {
      if (index > 0) {
        result.text += '\n';
        result.lines.push(lineOf(element));
      }
      write(element, options, result);
    });
  } else if (isTranslation(node)) {
    write(options.translated ? node.whenFalse : node.whenTrue, options, result);
  } else if (ts.isTemplateExpression(node)) {
    write(node.head, options, result);
    for (const span of node.templateSpans) {
      write(span.expression, options, result);
      write(span.literal, options, result);
    }
  } else if (ts.isStringLiteral(node) || ts.isTemplateLiteralToken(node)) {
    result.text += options.raw ? node.rawText : node.text;
    result.lines.push(...followingLines(node.getText(), lineOf(node), options.raw));
  } else {
    result.text += `\${${node.getText().replace(/\s+/g, ' ')}}`;
  }
}

/** The line of the file where each line of a text starts, after the first. */
function followingLines(written, first, raw) {
  const lines = [];
  let line = first;
  for (const [token] of written.matchAll(/\\?(?:\r\n|[^])/g)) {
    if (token.endsWith('\n')) {
      line += 1;
      if (raw || !token.startsWith('\\')) lines.push(line);
    } else if (token === '\\n' && !raw) {
      lines.push(line);
    }
  }
  return lines;
}

function lineOf(node) {
  const source = node.getSourceFile();
  return source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
}

/** What the lesson calls the example: the key, case, variable or function that holds it. */
function nameOf(node) {
  for (let at = node.parent; at && !ts.isJsxOpeningLikeElement(at); at = at.parent) {
    if (ts.isJsxElement(at)) break;
    const name = (ts.isCaseClause(at) ? at.expression : at.name)?.text;
    if (name && name !== 'code') return name.replace(/\W+/g, '-').replace(/^-|-$/g, '');
  }
  return 'example';
}

/** Two examples of a lesson with the same name are told apart by a number. */
function numbered(name, used) {
  const count = (used.get(name) ?? 0) + 1;
  used.set(name, count);
  return count === 1 ? name : `${name}-${count}`;
}
