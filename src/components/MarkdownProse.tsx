import React from 'react';

interface MarkdownProseProps {
  content: string;
}

function renderInline(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-stone-900 dark:text-stone-100">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return (
        <em key={idx} className="italic text-stone-800 dark:text-stone-200">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="font-mono text-[0.85em] px-1 py-0.5 bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-200 rounded"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const MarkdownProse: React.FC<MarkdownProseProps> = ({ content }) => {
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  let listBuffer: string[] = [];

  const flushList = (keyPrefix: string) => {
    if (listBuffer.length === 0) return;
    elements.push(
      <ul key={`${keyPrefix}-ul`} className="space-y-2 pl-5 my-3 list-disc text-stone-800 dark:text-stone-200">
        {listBuffer.map((item, idx) => (
          <li key={idx} className="text-[15.5px] leading-relaxed">
            {renderInline(item)}
          </li>
        ))}
      </ul>
    );
    listBuffer = [];
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(`l-${idx}`);
      return;
    }

    if (line.startsWith('### ')) {
      flushList(`h3-${idx}`);
      elements.push(
        <h4
          key={`h3-${idx}`}
          className="font-serif text-xl font-bold text-stone-900 dark:text-stone-100 mt-5 mb-2"
        >
          {renderInline(line.slice(4))}
        </h4>
      );
    } else if (line.startsWith('## ') || line.startsWith('# ')) {
      flushList(`h2-${idx}`);
      const title = line.startsWith('## ') ? line.slice(3) : line.slice(2);
      elements.push(
        <h3
          key={`h2-${idx}`}
          className="font-serif text-2xl font-bold text-stone-900 dark:text-stone-100 mt-5 mb-2.5 pb-1.5 border-b border-[#DFD2BA] dark:border-stone-800"
        >
          {renderInline(title)}
        </h3>
      );
    } else if (line.startsWith('- ') || line.startsWith('* ') || /^\d+\.\s/.test(line)) {
      const cleaned = line.replace(/^([-*]|\d+\.)\s+/, '');
      listBuffer.push(cleaned);
    } else if (line.startsWith('> ')) {
      flushList(`bq-${idx}`);
      elements.push(
        <blockquote
          key={`bq-${idx}`}
          className="my-3.5 py-2.5 px-4 border border-[#E5C68E] dark:border-amber-800/50 bg-[#FCF2DE] dark:bg-amber-950/30 font-serif italic text-lg text-stone-900 dark:text-stone-100 rounded-md"
        >
          {renderInline(line.slice(2))}
        </blockquote>
      );
    } else {
      flushList(`p-${idx}`);
      elements.push(
        <p key={`p-${idx}`} className="text-[15.5px] leading-relaxed text-stone-800 dark:text-stone-200 my-2.5">
          {renderInline(line)}
        </p>
      );
    }
  });

  flushList('end');
  return <div className="space-y-1">{elements}</div>;
};
