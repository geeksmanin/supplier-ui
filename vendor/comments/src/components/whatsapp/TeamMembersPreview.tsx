import React, { useState } from 'react';

export interface TeamMembersPreviewProps {
  names?: string[];
  previewCount?: number;
}

export const TeamMembersPreview: React.FC<TeamMembersPreviewProps> = ({
  names = [],
  previewCount = 4,
}) => {
  const [expanded, setExpanded] = useState(false);

  if (!names || names.length === 0) return null;

  const hasMore = names.length > previewCount;
  const visible = expanded || !hasMore ? names : names.slice(0, previewCount);

  return (
    <div
      style={{
        fontSize: '0.7rem',
        color: '#475569',
        marginTop: '2px',
        lineHeight: 1.35,
        whiteSpace: 'normal',
        wordBreak: 'break-word',
      }}
    >
      Includes: {visible.join(', ')}
      {hasMore && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setExpanded((prev) => !prev);
          }}
          style={{
            background: 'none',
            border: 'none',
            padding: 0,
            marginLeft: '4px',
            color: '#008069',
            fontWeight: 600,
            fontSize: '0.7rem',
            cursor: 'pointer',
          }}
        >
          {expanded ? 'Show less' : `+${names.length - previewCount} more`}
        </button>
      )}
    </div>
  );
};

