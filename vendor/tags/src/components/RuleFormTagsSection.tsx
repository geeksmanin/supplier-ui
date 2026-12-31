import React from 'react';
import { desktopStyles as styles } from './RuleFormPage.styles';

interface RuleFormTagsSectionProps {
  tags: string[];
  tagInput: string;
  setTagInput: (v: string) => void;
  onAddTag: () => void;
  onRemoveTag: (idx: number) => void;
}

export const RuleFormTagsSection: React.FC<RuleFormTagsSectionProps> = ({
  tags,
  tagInput,
  setTagInput,
  onAddTag,
  onRemoveTag,
}) => (
  <div style={styles.card}>
    <h2 style={styles.sectionTitleTags}>3. Entity Tags to Apply</h2>
    <div style={styles.tagInputRow}>
      <input
        type="text"
        placeholder="Add tag (e.g. auto-joined, vip-ticket)..."
        value={tagInput}
        onChange={(e) => setTagInput(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            onAddTag();
          }
        }}
        style={styles.tagInput}
      />
      <button type="button" onClick={onAddTag} style={styles.addTagBtn}>
        Add Tag
      </button>
    </div>

    <div style={styles.tagList}>
      {tags.map((tag, idx) => (
        <span key={idx} style={styles.tagChip}>
          #{tag}
          <button type="button" onClick={() => onRemoveTag(idx)} style={styles.tagRemoveBtn}>
            ✕
          </button>
        </span>
      ))}
    </div>
  </div>
);
