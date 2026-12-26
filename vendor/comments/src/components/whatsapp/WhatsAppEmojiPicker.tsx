import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Search, X, Smile, ThumbsUp, Heart, Sparkles, Coffee, Car, Lightbulb } from 'lucide-react';
import { useShortcutAction, useShortcutScope } from '@geeksman/core-ui';

export interface WhatsAppEmojiPickerProps {
  onSelectEmoji: (emoji: string) => void;
  onClose: () => void;
  isMobile?: boolean;
}

interface EmojiCategory {
  id: string;
  name: string;
  icon: string;
  emojis: { char: string; keywords: string[] }[];
}

const CATEGORIES: EmojiCategory[] = [
  {
    id: 'smileys',
    name: 'Smileys & Emotion',
    icon: '😀',
    emojis: [
      { char: '😀', keywords: ['grinning', 'smile', 'happy', 'face'] },
      { char: '😃', keywords: ['smiley', 'happy', 'joy', 'smile'] },
      { char: '😄', keywords: ['smile', 'happy', 'laugh', 'pleased'] },
      { char: '😁', keywords: ['grin', 'beaming', 'smile'] },
      { char: '😆', keywords: ['laughing', 'lol', 'haha'] },
      { char: '😅', keywords: ['sweat', 'smile', 'relief'] },
      { char: '😂', keywords: ['joy', 'tears', 'crying', 'laugh', 'lol'] },
      { char: '🤣', keywords: ['rofl', 'rolling', 'laughing', 'lol'] },
      { char: '🥲', keywords: ['smiling', 'tear', 'grateful'] },
      { char: '🥹', keywords: ['holding', 'tears', 'emotional', 'pleading'] },
      { char: '😊', keywords: ['blush', 'proud', 'smile', 'happy'] },
      { char: '😇', keywords: ['angel', 'halo', 'innocent'] },
      { char: '🙂', keywords: ['slight', 'smile'] },
      { char: '🙃', keywords: ['upside', 'down', 'sarcasm'] },
      { char: '😉', keywords: ['wink', 'flirt'] },
      { char: '😌', keywords: ['relieved', 'peace'] },
      { char: '😍', keywords: ['heart', 'eyes', 'love', 'crush'] },
      { char: '🥰', keywords: ['smiling', 'hearts', 'adore', 'love'] },
      { char: '😘', keywords: ['kiss', 'blow', 'love'] },
      { char: '😗', keywords: ['kissing'] },
      { char: '😙', keywords: ['kissing', 'smiling'] },
      { char: '😚', keywords: ['kissing', 'closed', 'eyes'] },
      { char: '😋', keywords: ['yum', 'delicious', 'tasty'] },
      { char: '😛', keywords: ['tongue', 'silly'] },
      { char: '😝', keywords: ['tongue', 'squint'] },
      { char: '😜', keywords: ['winking', 'tongue', 'joke'] },
      { char: '🤪', keywords: ['zany', 'crazy', 'wild'] },
      { char: '🤨', keywords: ['raised', 'eyebrow', 'skeptical'] },
      { char: '🧐', keywords: ['monocle', 'curious', 'inspect'] },
      { char: '🤓', keywords: ['nerd', 'geek', 'glasses'] },
      { char: '😎', keywords: ['cool', 'sunglasses', 'awesome'] },
      { char: '🥸', keywords: ['disguise', 'mustache'] },
      { char: '🤩', keywords: ['star', 'struck', 'excited'] },
      { char: '🥳', keywords: ['party', 'celebrate', 'hat'] },
      { char: '😏', keywords: ['smirk', 'suggestive'] },
      { char: '😒', keywords: ['unamused', 'bored'] },
      { char: '😞', keywords: ['disappointed', 'sad'] },
      { char: '😔', keywords: ['pensive', 'sad', 'sorrow'] },
      { char: '😟', keywords: ['worried', 'nervous'] },
      { char: '😕', keywords: ['confused'] },
      { char: '🙁', keywords: ['slightly', 'frowning'] },
      { char: '☹️', keywords: ['frowning', 'sad'] },
      { char: '😣', keywords: ['persevering', 'struggle'] },
      { char: '😖', keywords: ['confounded'] },
      { char: '😫', keywords: ['tired'] },
      { char: '😩', keywords: ['weary', 'distressed'] },
      { char: '🥺', keywords: ['pleading', 'begging', 'puppy'] },
      { char: '😢', keywords: ['crying', 'sad', 'tear'] },
      { char: '😭', keywords: ['sob', 'crying', 'loudly'] },
      { char: '😤', keywords: ['triumph', 'proud', 'steam'] },
      { char: '😠', keywords: ['angry', 'mad'] },
      { char: '😡', keywords: ['pouting', 'rage', 'mad'] },
      { char: '🤬', keywords: ['cursing', 'swearing', 'mad'] },
      { char: '🤯', keywords: ['exploding', 'mindblown'] },
      { char: '😳', keywords: ['flushed', 'embarrassed'] },
      { char: '🥵', keywords: ['hot', 'sweat'] },
      { char: '🥶', keywords: ['cold', 'freezing'] },
      { char: '😱', keywords: ['screaming', 'fear', 'shock'] },
      { char: '😨', keywords: ['fearful', 'scared'] },
      { char: '😰', keywords: ['anxious', 'blue'] },
      { char: '😥', keywords: ['sad', 'relieved'] },
      { char: '😓', keywords: ['downcast', 'sweat'] },
    ],
  },
  {
    id: 'people',
    name: 'Gestures & People',
    icon: '👍',
    emojis: [
      { char: '👍', keywords: ['thumbs', 'up', 'yes', 'approve', 'ok', 'good', 'agree'] },
      { char: '👎', keywords: ['thumbs', 'down', 'no', 'disapprove', 'bad'] },
      { char: '👏', keywords: ['clap', 'applause', 'praise', 'bravo'] },
      { char: '🙌', keywords: ['raising', 'hands', 'celebrate', 'hooray'] },
      { char: '👐', keywords: ['open', 'hands'] },
      { char: '🤲', keywords: ['palms', 'up', 'together', 'pray'] },
      { char: '🤝', keywords: ['handshake', 'deal', 'agreement', 'partner'] },
      { char: '🙏', keywords: ['pray', 'please', 'thanks', 'thank', 'you', 'namaste'] },
      { char: '✌️', keywords: ['peace', 'victory', 'two'] },
      { char: '🤞', keywords: ['fingers', 'crossed', 'luck', 'hope'] },
      { char: '🤟', keywords: ['love', 'you', 'gesture'] },
      { char: '🤘', keywords: ['rock', 'on', 'horns'] },
      { char: '👌', keywords: ['ok', 'perfect', 'fine', 'good'] },
      { char: '🤌', keywords: ['pinched', 'fingers', 'italian'] },
      { char: '🤏', keywords: ['pinching', 'small', 'little'] },
      { char: '👈', keywords: ['point', 'left'] },
      { char: '👉', keywords: ['point', 'right'] },
      { char: '👆', keywords: ['point', 'up'] },
      { char: '👇', keywords: ['point', 'down'] },
      { char: '☝️', keywords: ['index', 'point', 'up', 'one'] },
      { char: '✋', keywords: ['raised', 'hand', 'stop', 'five', 'highfive'] },
      { char: '🤚', keywords: ['raised', 'back', 'hand'] },
      { char: '🖐️', keywords: ['hand', 'splayed', 'fingers'] },
      { char: '🖖', keywords: ['vulcan', 'salute', 'spock'] },
      { char: '👋', keywords: ['wave', 'waving', 'hello', 'bye', 'hi'] },
      { char: '🤙', keywords: ['call', 'me', 'shaka'] },
      { char: '💪', keywords: ['flex', 'bicep', 'strong', 'muscle', 'power'] },
      { char: '🧑‍💼', keywords: ['office', 'worker', 'business', 'staff'] },
      { char: '👨‍💼', keywords: ['man', 'office', 'worker', 'manager'] },
      { char: '👩‍💼', keywords: ['woman', 'office', 'worker', 'manager'] },
    ],
  },
  {
    id: 'nature',
    name: 'Animals & Nature',
    icon: '🐶',
    emojis: [
      { char: '🐶', keywords: ['dog', 'puppy', 'pet'] },
      { char: '🐱', keywords: ['cat', 'kitty', 'pet'] },
      { char: '🐭', keywords: ['mouse'] },
      { char: '🐹', keywords: ['hamster'] },
      { char: '🐰', keywords: ['rabbit', 'bunny'] },
      { char: '🦊', keywords: ['fox'] },
      { char: '🐻', keywords: ['bear'] },
      { char: '🐼', keywords: ['panda'] },
      { char: '🐨', keywords: ['koala'] },
      { char: '🐯', keywords: ['tiger'] },
      { char: '🦁', keywords: ['lion'] },
      { char: '🐮', keywords: ['cow'] },
      { char: '🐷', keywords: ['pig'] },
      { char: '🐸', keywords: ['frog'] },
      { char: '🐵', keywords: ['monkey'] },
      { char: '🐔', keywords: ['chicken'] },
      { char: '🐧', keywords: ['penguin'] },
      { char: '🐦', keywords: ['bird'] },
      { char: '🐤', keywords: ['chick'] },
      { char: '🦆', keywords: ['duck'] },
      { char: '🦅', keywords: ['eagle'] },
      { char: '🦉', keywords: ['owl'] },
      { char: '🐴', keywords: ['horse'] },
      { char: '🦄', keywords: ['unicorn'] },
      { char: '🐝', keywords: ['bee', 'honey'] },
      { char: '🦋', keywords: ['butterfly'] },
      { char: '🪴', keywords: ['potted', 'plant'] },
      { char: '🌱', keywords: ['seedling', 'grow', 'plant'] },
      { char: '🌿', keywords: ['herb', 'leaf'] },
      { char: '🍀', keywords: ['clover', 'four', 'leaf', 'luck'] },
      { char: '🌸', keywords: ['cherry', 'blossom', 'flower'] },
      { char: '🌺', keywords: ['hibiscus', 'flower'] },
      { char: '🌻', keywords: ['sunflower', 'flower'] },
      { char: '🌹', keywords: ['rose', 'flower'] },
    ],
  },
  {
    id: 'food',
    name: 'Food & Drink',
    icon: '☕️',
    emojis: [
      { char: '🍏', keywords: ['green', 'apple', 'fruit'] },
      { char: '🍎', keywords: ['red', 'apple', 'fruit'] },
      { char: '🍌', keywords: ['banana', 'fruit'] },
      { char: '🍉', keywords: ['watermelon', 'fruit'] },
      { char: '🍇', keywords: ['grapes', 'fruit'] },
      { char: '🍓', keywords: ['strawberry', 'fruit'] },
      { char: '🥭', keywords: ['mango', 'fruit'] },
      { char: '🍍', keywords: ['pineapple', 'fruit'] },
      { char: '🥑', keywords: ['avocado'] },
      { char: '🥦', keywords: ['broccoli'] },
      { char: '🌽', keywords: ['corn'] },
      { char: '🥕', keywords: ['carrot'] },
      { char: '🥐', keywords: ['croissant', 'bread'] },
      { char: '🍞', keywords: ['bread', 'toast'] },
      { char: '🧀', keywords: ['cheese'] },
      { char: '🍳', keywords: ['egg', 'cooking'] },
      { char: '🍔', keywords: ['burger', 'hamburger', 'fastfood'] },
      { char: '🍟', keywords: ['fries', 'french', 'chips'] },
      { char: '🍕', keywords: ['pizza', 'slice'] },
      { char: '🥪', keywords: ['sandwich'] },
      { char: '🌮', keywords: ['taco'] },
      { char: '🥗', keywords: ['salad', 'healthy'] },
      { char: '🍝', keywords: ['pasta', 'spaghetti'] },
      { char: '🍜', keywords: ['ramen', 'noodles', 'soup'] },
      { char: '☕️', keywords: ['coffee', 'tea', 'cafe', 'hot'] },
      { char: '🧃', keywords: ['juice', 'box', 'drink'] },
      { char: '🥤', keywords: ['cup', 'straw', 'soda'] },
      { char: '🍺', keywords: ['beer', 'drink', 'cheers'] },
    ],
  },
  {
    id: 'travel',
    name: 'Travel & Places',
    icon: '🚗',
    emojis: [
      { char: '🚗', keywords: ['car', 'automobile', 'vehicle'] },
      { char: '🚕', keywords: ['taxi', 'cab'] },
      { char: '🚙', keywords: ['suv', 'vehicle'] },
      { char: '🚌', keywords: ['bus'] },
      { char: '🏎️', keywords: ['racecar', 'fast'] },
      { char: '🚓', keywords: ['police'] },
      { char: '🚑', keywords: ['ambulance'] },
      { char: '🚒', keywords: ['fire', 'truck'] },
      { char: '🛻', keywords: ['pickup', 'truck'] },
      { char: '🚚', keywords: ['truck', 'delivery', 'logistics'] },
      { char: '🚛', keywords: ['semi', 'truck'] },
      { char: '🚜', keywords: ['tractor', 'farm'] },
      { char: '🛵', keywords: ['scooter', 'motorcycle'] },
      { char: '🏍️', keywords: ['motorcycle', 'bike'] },
      { char: '🚲', keywords: ['bicycle', 'bike'] },
      { char: '✈️', keywords: ['airplane', 'flight', 'travel'] },
      { char: '🚀', keywords: ['rocket', 'launch', 'space', 'speed'] },
      { char: '🚁', keywords: ['helicopter'] },
      { char: '⛵️', keywords: ['sailboat', 'boat'] },
      { char: '🚢', keywords: ['ship', 'cruise'] },
      { char: '🚂', keywords: ['train', 'locomotive'] },
      { char: '🏠', keywords: ['house', 'home'] },
      { char: '🏢', keywords: ['office', 'building', 'work'] },
      { char: '🏥', keywords: ['hospital', 'clinic'] },
      { char: '🏦', keywords: ['bank', 'money'] },
      { char: '🏭', keywords: ['factory', 'industry', 'warehouse'] },
    ],
  },
  {
    id: 'objects',
    name: 'Objects & Tech',
    icon: '💡',
    emojis: [
      { char: '📱', keywords: ['phone', 'mobile', 'iphone'] },
      { char: '💻', keywords: ['laptop', 'computer', 'macbook'] },
      { char: '🖥️', keywords: ['desktop', 'monitor', 'screen'] },
      { char: '⌨️', keywords: ['keyboard'] },
      { char: '🖱️', keywords: ['mouse'] },
      { char: '🖨️', keywords: ['printer'] },
      { char: '📷', keywords: ['camera', 'photo'] },
      { char: '💡', keywords: ['bulb', 'light', 'idea'] },
      { char: '🔦', keywords: ['flashlight'] },
      { char: '⏰', keywords: ['clock', 'alarm', 'time'] },
      { char: '⏱️', keywords: ['stopwatch', 'timer'] },
      { char: '📦', keywords: ['package', 'box', 'shipping', 'order', 'parcel'] },
      { char: '📝', keywords: ['memo', 'note', 'document', 'write'] },
      { char: '📄', keywords: ['page', 'document', 'file'] },
      { char: '📈', keywords: ['chart', 'up', 'growth', 'trending'] },
      { char: '📉', keywords: ['chart', 'down', 'decline'] },
      { char: '📊', keywords: ['bar', 'chart', 'analytics'] },
      { char: '📁', keywords: ['folder'] },
      { char: '📂', keywords: ['open', 'folder'] },
      { char: '📌', keywords: ['pushpin', 'pin'] },
      { char: '📍', keywords: ['location', 'pin', 'map'] },
      { char: '🔒', keywords: ['lock', 'locked', 'secure'] },
      { char: '🔓', keywords: ['unlock', 'open'] },
      { char: '🔑', keywords: ['key', 'access', 'password'] },
      { char: '🔨', keywords: ['hammer', 'build'] },
      { char: '🔧', keywords: ['wrench', 'tool'] },
      { char: '🛠️', keywords: ['tools', 'repair'] },
      { char: '✉️', keywords: ['envelope', 'mail', 'email'] },
      { char: '📨', keywords: ['incoming', 'mail'] },
      { char: '💰', keywords: ['money', 'bag', 'dollar', 'cash'] },
      { char: '💵', keywords: ['dollar', 'bill', 'money', 'cash'] },
      { char: '💳', keywords: ['credit', 'card', 'payment'] },
      { char: '🏷️', keywords: ['label', 'tag', 'price'] },
      { char: '🎁', keywords: ['gift', 'present', 'reward'] },
      { char: '🛒', keywords: ['cart', 'shopping', 'ecommerce'] },
    ],
  },
  {
    id: 'symbols',
    name: 'Symbols & Hearts',
    icon: '❤️',
    emojis: [
      { char: '❤️', keywords: ['red', 'heart', 'love'] },
      { char: '🧡', keywords: ['orange', 'heart'] },
      { char: '💛', keywords: ['yellow', 'heart'] },
      { char: '💚', keywords: ['green', 'heart'] },
      { char: '💙', keywords: ['blue', 'heart'] },
      { char: '💜', keywords: ['purple', 'heart'] },
      { char: '🖤', keywords: ['black', 'heart'] },
      { char: '🤍', keywords: ['white', 'heart'] },
      { char: '🤎', keywords: ['brown', 'heart'] },
      { char: '💔', keywords: ['broken', 'heart'] },
      { char: '❤️‍🔥', keywords: ['heart', 'fire', 'passion'] },
      { char: '❣️', keywords: ['heart', 'exclamation'] },
      { char: '💕', keywords: ['two', 'hearts'] },
      { char: '💞', keywords: ['revolving', 'hearts'] },
      { char: '💓', keywords: ['beating', 'heart'] },
      { char: '💗', keywords: ['growing', 'heart'] },
      { char: '💖', keywords: ['sparkling', 'heart'] },
      { char: '💘', keywords: ['cupid', 'arrow'] },
      { char: '💝', keywords: ['heart', 'ribbon'] },
      { char: '🔔', keywords: ['bell', 'notification', 'alert'] },
      { char: '🔕', keywords: ['bell', 'slash', 'mute'] },
      { char: '📢', keywords: ['loudspeaker', 'announcement'] },
      { char: '📣', keywords: ['megaphone'] },
      { char: '💬', keywords: ['speech', 'bubble', 'chat', 'message'] },
      { char: '💭', keywords: ['thought', 'bubble'] },
      { char: '✅', keywords: ['check', 'mark', 'done', 'yes', 'verified', 'approved'] },
      { char: '❌', keywords: ['cross', 'mark', 'no', 'cancel', 'rejected'] },
      { char: '⭕️', keywords: ['circle', 'ring'] },
      { char: '🛑', keywords: ['stop', 'sign'] },
      { char: '⚠️', keywords: ['warning', 'caution', 'alert'] },
      { char: '🎯', keywords: ['target', 'direct', 'hit', 'bullseye'] },
      { char: '🏆', keywords: ['trophy', 'winner', 'first', 'award'] },
      { char: '🥇', keywords: ['gold', 'medal', 'first'] },
      { char: '🥈', keywords: ['silver', 'medal', 'second'] },
      { char: '🥉', keywords: ['bronze', 'medal', 'third'] },
      { char: '💯', keywords: ['hundred', '100', 'perfect', 'score'] },
      { char: '⚡️', keywords: ['zap', 'lightning', 'fast', 'electric'] },
      { char: '✨', keywords: ['sparkles', 'stars', 'magic', 'clean'] },
      { char: '🔥', keywords: ['fire', 'flame', 'lit', 'hot'] },
    ],
  },
];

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

const styles: Record<string, React.CSSProperties> = {
  container: {
    backgroundColor: '#ffffff',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    zIndex: 1000,
  },
  desktopContainer: {
    position: 'absolute',
    bottom: '56px',
    left: '12px',
    width: '330px',
    height: '360px',
    borderRadius: '12px',
    border: '1px solid #e9edef',
    boxShadow: '0 4px 24px rgba(11, 20, 26, 0.18)',
    animation: 'fadeInUp 0.15s ease-out',
  },
  mobileContainer: {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    height: '320px',
    borderTopLeftRadius: '16px',
    borderTopRightRadius: '16px',
    borderTop: '1px solid #e9edef',
    boxShadow: '0 -4px 24px rgba(11, 20, 26, 0.15)',
    animation: 'slideUp 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
  },
  header: {
    padding: '8px 10px',
    borderBottom: '1px solid #f0f2f5',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: '#ffffff',
  },
  searchBox: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    backgroundColor: '#f0f2f5',
    borderRadius: '8px',
    padding: '6px 10px',
  },
  searchInput: {
    flex: 1,
    border: 'none',
    outline: 'none',
    backgroundColor: 'transparent',
    fontSize: '0.85rem',
    color: '#111b21',
  },
  clearBtn: {
    background: 'none',
    border: 'none',
    padding: 0,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    padding: '4px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    borderRadius: '50%',
    color: '#54656f',
  },
  scrollArea: {
    flex: 1,
    overflowY: 'auto',
    padding: '8px 10px',
  },
  sectionTitle: {
    fontSize: '0.75rem',
    fontWeight: 700,
    color: '#667781',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    marginBottom: '8px',
  },
  emojiGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(7, 1fr)',
    gap: '4px',
  },
  emojiCell: {
    background: 'transparent',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1.45rem',
    cursor: 'pointer',
    padding: '6px 0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    lineHeight: 1,
    transition: 'background-color 0.1s ease, transform 0.1s ease',
  },
  emptyState: {
    padding: '24px 0',
    textAlign: 'center',
    fontSize: '0.85rem',
    color: '#8696a0',
  },
  tabBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderTop: '1px solid #f0f2f5',
    backgroundColor: '#f8fafc',
    padding: '4px 6px',
  },
  tabBtn: {
    background: 'transparent',
    border: 'none',
    padding: '6px 8px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '1.15rem',
    lineHeight: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.6,
    transition: 'opacity 0.15s, background-color 0.15s',
  },
  activeTabBtn: {
    opacity: 1,
    backgroundColor: '#e2e8f0',
  },
};
