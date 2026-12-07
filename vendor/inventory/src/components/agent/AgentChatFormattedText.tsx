import React from 'react';

export const AgentChatFormattedText: React.FC<{ text: string }> = ({ text }) => {
  if (!text) return null;
  const lines = text
    .split('\n')
    .filter((l) => !/^[•\-\*]?\s*\*?Voucher\*?:/i.test(l.trim()) && !/STK-(?:STOCK_IN|STOCK_OUT|TRANSFER)-/i.test(l.trim()));

  return (
    <>
      {lines.map((line, lIdx) => {
        const parts = line.split(/(\*[^*]+\*|_[^_]+_|`[^`]+`)/g);
        return (
          <div key={lIdx} style={{ minHeight: line.trim() ? undefined : '0.5em', lineHeight: 1.45 }}>
            {parts.map((part, pIdx) => {
              if (part.startsWith('*') && part.endsWith('*') && part.length > 2) return <strong key={pIdx}>{part.slice(1, -1)}</strong>;
              if (part.startsWith('_') && part.endsWith('_') && part.length > 2) return <em key={pIdx}>{part.slice(1, -1)}</em>;
              if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
                return (
                  <code key={pIdx} style={{ backgroundColor: 'rgba(0,0,0,0.06)', padding: '2px 5px', borderRadius: 4, fontSize: '0.9em', fontFamily: 'monospace' }}>
                    {part.slice(1, -1)}
                  </code>
                );
              }
              return part;
            })}
          </div>
        );
      })}
    </>
  );
};
