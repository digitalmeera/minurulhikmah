import React from 'react';

interface RichTextBoldProps {
  text: string;
  className?: string;
}

/**
 * Merender teks dengan penanda **tebal** secara aman melalui JSX tanpa HTML injection.
 */
export const RichTextBold: React.FC<RichTextBoldProps> = ({ text, className }) => {
  const parts = String(text || '').split(/(\*\*[^*]+\*\*)/g);
  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
          return (
            <strong key={idx} className="font-bold text-[#113d22]">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </span>
  );
};
