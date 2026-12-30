/**
 * Pointer Quest Design System - CodeBlock Component
 *
 * Shows source code exactly as it was written. C and C++ are coloured in one pass over the text,
 * so no rule ever works on what another one produced.
 */

import React, { memo, useEffect, useRef, useState, type ReactNode } from 'react';
import styled, { css, type DefaultTheme } from 'styled-components';
import { useApp } from '../../context/AppContext';
import { theme as tokens } from '../theme';
import type { ThemeName } from '../themes';

type NoteKind = 'info' | 'warning' | 'error' | 'success';

export interface CodeBlockProps {
  children?: string;
  code?: string;
  language?: 'cpp' | 'c' | 'javascript' | 'typescript' | 'bash' | 'text';
  title?: string;
  filename?: string;
  /** Lines to point out. The first one is 1. */
  highlightLines?: number[];
  showLineNumbers?: boolean;
  /** Height from which the code scrolls. */
  maxHeight?: string;
  copyable?: boolean;
  editable?: boolean;
  onEdit?: (code: string) => void;
  /** Notes about a line. They go under the code, so that they never cover it. */
  annotations?: Array<{
    line: number;
    content: ReactNode;
    type?: NoteKind;
  }>;
  className?: string;
}

const texts = {
  en: {
    plainText: 'Text',
    codeIn: (language: string) => `${language} code`,
    copy: 'Copy',
    copied: 'Copied',
    notCopied: 'Could not copy',
    edit: 'Edit',
    save: 'Save',
    line: 'Line',
    kinds: { info: '', warning: ', warning', error: ', error', success: ', correct' },
  },
  es: {
    plainText: 'Texto',
    codeIn: (language: string) => `Código ${language}`,
    copy: 'Copiar',
    copied: 'Copiado',
    notCopied: 'No se ha podido copiar',
    edit: 'Editar',
    save: 'Guardar',
    line: 'Línea',
    kinds: { info: '', warning: ', aviso', error: ', error', success: ', correcto' },
  },
};

const languageNames = {
  cpp: 'C++',
  c: 'C',
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  bash: 'Bash',
  text: '',
};

interface Palette {
  background: string;
  header: string;
  border: string;
  text: string;
  muted: string;
  focus: string;
  keyword: string;
  string: string;
  comment: string;
  number: string;
  directive: string;
  /** Band behind a line, and the colour of its edge. */
  marks: Record<NoteKind, { band: string; edge: string }>;
}

/**
 * The backgrounds are opaque because every lesson paints its own behind, and through a translucent
 * one the contrast would depend on it.
 */
const palettes: Record<ThemeName, Palette> = {
  dark: {
    background: '#0a0d1a',
    header: '#141829',
    border: '#2f3650',
    text: '#f8f8f2',
    muted: '#a3b0c2',
    focus: '#00d4ff',
    keyword: '#6cb6f0',
    string: '#e0a184',
    comment: '#85b872',
    number: '#b5cea8',
    directive: '#d197cb',
    marks: {
      info: { band: '#0b2a38', edge: '#00d4ff' },
      warning: { band: '#2e2812', edge: '#ffca28' },
      error: { band: '#331a22', edge: '#ff6b6b' },
      success: { band: '#0d2f26', edge: '#00ff88' },
    },
  },
  light: {
    background: '#f8fafc',
    header: '#e9eef5',
    border: '#c3cddb',
    text: '#1a202c',
    muted: '#4a5568',
    focus: '#0b62a8',
    keyword: '#0b4fa8',
    string: '#9a2411',
    comment: '#2c6136',
    number: '#0a5c4a',
    directive: '#81218a',
    marks: {
      info: { band: '#d9eefa', edge: '#0b62a8' },
      warning: { band: '#fdf0c4', edge: '#a16207' },
      error: { band: '#fde3e3', edge: '#c53030' },
      success: { band: '#dcf5e5', edge: '#23774a' },
    },
  },
  'high-contrast': {
    background: '#000000',
    header: '#000000',
    border: '#ffffff',
    text: '#ffffff',
    muted: '#ffffff',
    focus: '#ffff00',
    keyword: '#7cc7ff',
    string: '#ffb38a',
    comment: '#8fe08f',
    number: '#d7ffb0',
    directive: '#ff9df5',
    marks: {
      info: { band: '#00334d', edge: '#00ffff' },
      warning: { band: '#333300', edge: '#ffff00' },
      error: { band: '#4d0000', edge: '#ff8080' },
      success: { band: '#003300', edge: '#00ff00' },
    },
  },
};

const paletteOf = (theme: DefaultTheme): Palette =>
  palettes['mode' in theme ? (theme.mode as ThemeName) : 'dark'];

const colour =
  (name: Exclude<keyof Palette, 'marks'>) =>
  ({ theme }: { theme: DefaultTheme }) =>
    paletteOf(theme)[name];

const markColour =
  (part: 'band' | 'edge') =>
  ({ theme, $kind }: { theme: DefaultTheme; $kind: NoteKind }) =>
    paletteOf(theme).marks[$kind][part];

/** Of every line of code, in em. The numbers and the bands count on it to match their line. */
const lineHeight = 1.6;

// The ring that the application draws around what has the focus goes outside, where this box cuts it
const focusRing = css`
  &&:focus-visible {
    outline: 3px solid ${colour('focus')};
    outline-offset: -3px;
    box-shadow: none;
  }
`;

const Container = styled.div`
  /* The width of the code must not widen the column where the block is, so that it scrolls */
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  overflow: hidden;
  border: 1px solid ${colour('border')};
  border-radius: ${tokens.borderRadius.lg};
  background: ${colour('background')};
  color: ${colour('text')};
  text-align: left;
`;

const Header = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${tokens.spacing[1]} ${tokens.spacing[3]};
  padding: ${tokens.spacing[1]} ${tokens.spacing[1]} ${tokens.spacing[1]} ${tokens.spacing[4]};
  border-bottom: 1px solid ${colour('border')};
  background: ${colour('header')};
  font-size: ${tokens.typography.fontSize.sm};
`;

const Name = styled.span`
  color: ${colour('text')};
  font-weight: ${tokens.typography.fontWeight.semibold};
`;

const Detail = styled.span`
  color: ${colour('muted')};
`;

const Actions = styled.div`
  display: flex;
  align-items: center;
  gap: ${tokens.spacing[2]};
  margin-left: auto;
`;

const Action = styled.button`
  padding: ${tokens.spacing[1]} ${tokens.spacing[3]};
  border: 0;
  border-radius: ${tokens.borderRadius.sm};
  background: transparent;
  color: ${colour('text')};
  font: inherit;
  cursor: pointer;

  &:hover {
    background: ${colour('background')};
  }

  ${focusRing}
`;

const ScrollArea = styled.div`
  overflow: auto;

  /* The application separates what can have the focus on narrow screens */
  && {
    margin: 0;
  }

  ${focusRing}
`;

/** As wide as its longest line, so that a band also reaches what is out of sight. */
const Sheet = styled.div`
  position: relative;
  display: flex;
  width: max-content;
  min-width: 100%;
  padding: ${tokens.spacing[4]} 0;
  font-family: ${tokens.typography.fontFamily.code};
  font-size: ${tokens.typography.fontSize.sm};
  line-height: ${lineHeight};
`;

const Band = styled.span<{ $kind: NoteKind }>`
  position: absolute;
  right: 0;
  left: 0;
  height: ${lineHeight}em;
  border-left: 4px solid ${markColour('edge')};
  background: ${markColour('band')};
`;

const Numbers = styled.span`
  position: relative;
  padding: 0 ${tokens.spacing[3]} 0 ${tokens.spacing[4]};
  color: ${colour('muted')};
  text-align: right;
  white-space: pre;
  -webkit-user-select: none;
  user-select: none;
`;

const Code = styled.pre`
  position: relative;
  margin: 0;
  padding: 0 ${tokens.spacing[4]};
  font: inherit;
  tab-size: 4;
  white-space: pre;

  code {
    font: inherit;
  }

  .code-keyword {
    color: ${colour('keyword')};
  }

  .code-string {
    color: ${colour('string')};
  }

  .code-comment {
    color: ${colour('comment')};
  }

  .code-number {
    color: ${colour('number')};
  }

  .code-directive {
    color: ${colour('directive')};
  }
`;

const Editor = styled.textarea`
  display: block;
  width: 100%;
  padding: ${tokens.spacing[4]};
  border: 0;
  background: transparent;
  color: ${colour('text')};
  font-family: ${tokens.typography.fontFamily.code};
  font-size: ${tokens.typography.fontSize.sm};
  line-height: ${lineHeight};
  tab-size: 4;
  white-space: pre;
  resize: vertical;

  ${focusRing}
`;

const Notes = styled.ul`
  margin: 0;
  padding: ${tokens.spacing[3]} ${tokens.spacing[4]};
  border-top: 1px solid ${colour('border')};
  font-size: ${tokens.typography.fontSize.sm};
  list-style: none;
`;

const Note = styled.li<{ $kind: NoteKind }>`
  padding: ${tokens.spacing[1]} 0 ${tokens.spacing[1]} ${tokens.spacing[3]};
  border-left: 4px solid ${markColour('edge')};
  color: ${colour('text')};

  & + & {
    margin-top: ${tokens.spacing[2]};
  }
`;

/**
 * Without `and`, `or`, `not` and the other spellings of the operators: in the lessons those words
 * are always prose.
 */
const keywords = new Set(
  `alignas alignof asm auto bool break case catch char char8_t char16_t char32_t class co_await
  co_return co_yield concept const const_cast consteval constexpr constinit continue decltype default
  delete do double dynamic_cast else enum explicit export extern false final float for friend goto if
  inline int long mutable namespace new noexcept nullptr operator override private protected public
  register reinterpret_cast requires return short signed sizeof static static_assert static_cast
  struct switch template this thread_local throw true try typedef typeid typename union unsigned using
  virtual void volatile wchar_t while`.split(/\s+/),
);

/**
 * One alternative for each kind of token. The order counts: a quote inside a comment opens nothing,
 * and the one of 1'000 is not a character.
 */
const cppToken = new RegExp(
  [
    String.raw`(?<comment>//(?:\\\n|[^\n])*|/\*[\s\S]*?(?:\*/|(?![\s\S])))`,
    String.raw`(?<directive>^[ \t]*#[ \t]*\w+)(?:(?<gap>[ \t]*)(?<header><[^>\n]+>))?`,
    String.raw`(?<string>(?:u8|[uUL])?(?:R"(?<mark>[^()\\\s]{0,16})\([\s\S]*?\)\k<mark>"|"(?:\\[\s\S]|[^"\\\n])*"|'(?:\\(?:x[\da-fA-F]+|[0-7]{1,3}|.)|[^'\\\n]){1,4}'))`,
    String.raw`(?<number>(?:0[xX][\da-fA-F](?:'?[\da-fA-F])*|0[bB][01](?:'?[01])*|(?:\d(?:'?\d)*(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\w*)`,
    String.raw`[\p{L}_][\p{L}\p{N}_]*`,
  ].join('|'),
  'gmu',
);

type TokenKind = 'comment' | 'directive' | 'string' | 'number' | 'keyword';

/** Cuts the source into plain and coloured pieces. Put together again, they are the source. */
function paintCpp(source: string): ReactNode[] {
  const pieces: ReactNode[] = [];
  let end = 0;
  const add = (kind: TokenKind, text: string, start: number) => {
    pieces.push(
      source.slice(end, start),
      <span key={start} className={`code-${kind}`}>
        {text}
      </span>,
    );
    end = start + text.length;
  };
  for (const { 0: text, index: start = 0, groups = {} } of source.matchAll(cppToken)) {
    if (groups.directive) {
      add('directive', groups.directive, start);
      if (groups.header) add('string', groups.header, end + groups.gap.length);
    } else if (groups.comment) add('comment', text, start);
    else if (groups.string) add('string', text, start);
    else if (groups.number) add('number', text, start);
    else if (keywords.has(text)) add('keyword', text, start);
  }
  pieces.push(source.slice(end));
  return pieces;
}

/** Apart and memoized, because a lesson repaints all its blocks at each step of its animation. */
const Source = memo(function Source({ code, isCpp }: { code: string; isCpp: boolean }) {
  return (
    <Code>
      <code>{isCpp ? paintCpp(code) : code}</code>
    </Code>
  );
});

/** Whether the content of an element does not fit in it, also after either of them changes its size. */
function useScrolls(ref: React.RefObject<HTMLElement>, content: React.RefObject<HTMLElement>) {
  const [scrolls, setScrolls] = useState(false);
  useEffect(() => {
    if (!ref.current || !content.current) return undefined;
    const area = ref.current;
    const observer = new ResizeObserver(() =>
      setScrolls(area.scrollWidth > area.clientWidth || area.scrollHeight > area.clientHeight),
    );
    observer.observe(area);
    observer.observe(content.current);
    return () => observer.disconnect();
  }, [ref, content]);
  return scrolls;
}

export const CodeBlockComponent: React.FC<CodeBlockProps> = ({
  children,
  code,
  language = 'cpp',
  title,
  filename,
  highlightLines = [],
  showLineNumbers = true,
  maxHeight,
  copyable = true,
  editable = false,
  onEdit,
  annotations = [],
  className,
}) => {
  const text = texts[useApp().state.language];
  const [copy, setCopy] = useState<'copied' | 'notCopied'>();
  const [draft, setDraft] = useState<string>();
  const area = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const scrolls = useScrolls(area, sheet);

  useEffect(() => {
    if (!copy) return undefined;
    const timer = setTimeout(() => setCopy(undefined), 2_000);
    return () => clearTimeout(timer);
  }, [copy]);

  const source = code || children || '';
  // A line break at the end closes the last line, it does not open another one
  const lineCount = source.replace(/\n$/, '').split('\n').length;
  const languageName = languageNames[language];
  const name = title || filename || (languageName ? text.codeIn(languageName) : text.plainText);
  const marks = new Map<number, NoteKind>([
    ...highlightLines.map((line): [number, NoteKind] => [line, 'info']),
    ...annotations.map(({ line, type = 'info' }): [number, NoteKind] => [line, type]),
  ]);

  const copySource = async () => {
    try {
      await navigator.clipboard.writeText(source);
      setCopy('copied');
    } catch {
      // Without https there is no clipboard, and the browser can also refuse
      setCopy('notCopied');
    }
  };

  const save = () => {
    if (draft !== undefined) onEdit?.(draft);
    setDraft(undefined);
  };

  return (
    <Container className={className}>
      {(title || filename || copyable || editable) && (
        <Header>
          <Name>{name}</Name>
          {title && filename && <Detail>{filename}</Detail>}
          {(title || filename) && languageName && <Detail>{languageName}</Detail>}
          <Actions>
            <Detail role="status">{copy && text[copy]}</Detail>
            {copyable && (
              <Action type="button" aria-label={`${text.copy}: ${name}`} onClick={copySource}>
                {text.copy}
              </Action>
            )}
            {editable && (
              <Action
                type="button"
                aria-label={`${draft === undefined ? text.edit : text.save}: ${name}`}
                onClick={() => (draft === undefined ? setDraft(source) : save())}
              >
                {draft === undefined ? text.edit : text.save}
              </Action>
            )}
          </Actions>
        </Header>
      )}
      {draft === undefined ? (
        <ScrollArea
          ref={area}
          role="group"
          aria-label={name}
          tabIndex={scrolls ? 0 : undefined}
          style={{ maxHeight }}
        >
          <Sheet ref={sheet}>
            {[...marks]
              .filter(([line]) => line >= 1 && line <= lineCount)
              .map(([line, kind]) => (
                <Band
                  key={line}
                  $kind={kind}
                  data-line={line}
                  aria-hidden="true"
                  style={{ top: `calc(${tokens.spacing[4]} + ${line - 1} * ${lineHeight}em)` }}
                />
              ))}
            {showLineNumbers && (
              <Numbers aria-hidden="true">
                {Array.from({ length: lineCount }, (_, index) => index + 1).join('\n')}
              </Numbers>
            )}
            <Source code={source} isCpp={language === 'cpp' || language === 'c'} />
          </Sheet>
        </ScrollArea>
      ) : (
        <Editor
          aria-label={name}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          rows={draft.split('\n').length + 1}
          spellCheck={false}
        />
      )}
      {annotations.length > 0 && (
        <Notes>
          {annotations.map(({ line, content, type = 'info' }, index) => (
            <Note key={index} $kind={type}>
              <strong>{`${text.line} ${line}${text.kinds[type]}:`}</strong> {content}
            </Note>
          ))}
        </Notes>
      )}
    </Container>
  );
};

export const InlineCode = styled.code`
  padding: ${tokens.spacing[1]} ${tokens.spacing[2]};
  border: 1px solid ${colour('border')};
  border-radius: ${tokens.borderRadius.sm};
  background: ${colour('background')};
  color: ${colour('text')};
  font-family: ${tokens.typography.fontFamily.code};
  font-size: 0.9em;
`;

export const CodeSnippet = styled.pre`
  margin: ${tokens.spacing[2]} 0;
  padding: ${tokens.spacing[2]} ${tokens.spacing[3]};
  overflow-x: auto;
  border: 1px solid ${colour('border')};
  border-radius: ${tokens.borderRadius.md};
  background: ${colour('background')};
  color: ${colour('text')};
  font-family: ${tokens.typography.fontFamily.code};
  font-size: ${tokens.typography.fontSize.sm};
  line-height: 1.4;
`;

export default CodeBlockComponent;
