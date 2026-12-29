import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Search, X, Smile, ThumbsUp, Heart, Sparkles, Coffee, Car, Lightbulb } from 'lucide-react';
import { useShortcutAction, useShortcutScope } from '@geeksman/core-ui';

export interface WhatsAppEmojiPickerProps {
  onSelectEmoji: (emoji: string) => void;
  onClose: () => void;
  isMobile?: boolean;
}
import { CATEGORIES } from './WhatsAppEmojiPicker.data';
import { styles } from './WhatsAppEmojiPicker.styles';

export const WhatsAppEmojiPicker: React.FC<WhatsAppEmojiPickerProps> = ({
  onSelectEmoji,
  onClose,
  isMobile = false,
}) => {
  const [activeTab, setActiveTab] = useState<string>('smileys');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const popoverRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useShortcutScope('dropdown:wa-emoji-picker', true);
  useShortcutAction('dropdown.wa_emoji_picker.close', onClose, {
    scope: 'dropdown:wa-emoji-picker',
    defaultShortcut: 'escape',
    label: 'Close Emoji Picker',
    allowInInput: true,
  });

  // Close when clicking outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent | TouchEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [onClose]);

  // Filter emojis based on query
  const filteredEmojis = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return null;
    const matches: string[] = [];
    CATEGORIES.forEach((cat) => {
      cat.emojis.forEach((item) => {
        if (
          item.char.includes(q) ||
          item.keywords.some((k) => k.includes(q))
        ) {
          if (!matches.includes(item.char)) {
            matches.push(item.char);
          }
        }
      });
    });
    return matches;
  }, [searchQuery]);

  const activeCategory = useMemo(() => {
    return CATEGORIES.find((c) => c.id === activeTab) || CATEGORIES[0];
  }, [activeTab]);

  return (
    <div
      ref={popoverRef}
      style={{
        ...styles.container,
        ...(isMobile ? styles.mobileContainer : styles.desktopContainer),
      }}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header & Search */}
      <div style={styles.header}>
        <div style={styles.searchBox}>
          <Search size={16} color="#667781" />
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Search emoji..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={styles.searchInput}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              style={styles.clearBtn}
            >
              <X size={14} color="#667781" />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          style={styles.closeBtn}
          title="Close emoji picker"
        >
          <X size={18} color="#54656f" />
        </button>
      </div>

      {/* Emoji Content Area */}
      <div style={styles.scrollArea}>
        {filteredEmojis !== null ? (
          <div>
            <div style={styles.sectionTitle}>
              Search Results ({filteredEmojis.length})
            </div>
            {filteredEmojis.length === 0 ? (
              <div style={styles.emptyState}>No matching emojis found</div>
            ) : (
              <div style={styles.emojiGrid}>
                {filteredEmojis.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    style={styles.emojiCell}
                    onClick={() => onSelectEmoji(emoji)}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div>
            <div style={styles.sectionTitle}>{activeCategory.name}</div>
            <div style={styles.emojiGrid}>
              {activeCategory.emojis.map((item) => (
                <button
                  key={item.char}
                  type="button"
                  style={styles.emojiCell}
                  onClick={() => onSelectEmoji(item.char)}
                >
                  {item.char}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Category Tab Bar */}
      {!searchQuery && (
        <div style={styles.tabBar}>
          {CATEGORIES.map((cat) => {
            const isActive = cat.id === activeTab;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveTab(cat.id)}
                style={{
                  ...styles.tabBtn,
                  ...(isActive ? styles.activeTabBtn : {}),
                }}
                title={cat.name}
              >
                <span>{cat.icon}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

