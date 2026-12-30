import type { TextBlock } from './types';

const marked = /(`[^`]+`|\*\*(?:`[^`]+`|[^`*])+\*\*)/;

function Marked({ text }: { text: string }) {
  return (
    <>
      {text.split(marked).map((part, index) => {
        // Splitting with a group leaves the marked parts in the odd places
        if (index % 2 === 0) return part;
        if (part.startsWith('`')) return <code key={index}>{part.slice(1, -1)}</code>;
        return (
          <strong key={index}>
            <Marked text={part.slice(2, -2)} />
          </strong>
        );
      })}
    </>
  );
}

export default function TheoryText({ blocks }: { blocks: TextBlock[] }) {
  return (
    <>
      {blocks.map((block, index) => {
        if (typeof block === 'string') {
          return (
            <p key={index}>
              <Marked text={block} />
            </p>
          );
        }
        const List = Array.isArray(block) ? 'ul' : 'ol';
        const items = Array.isArray(block) ? block : block.steps;
        return (
          <List key={index}>
            {items.map((item, position) => (
              <li key={position}>
                <Marked text={item} />
              </li>
            ))}
          </List>
        );
      })}
    </>
  );
}
