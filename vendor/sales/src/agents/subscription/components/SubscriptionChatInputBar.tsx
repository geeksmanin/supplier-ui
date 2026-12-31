import React from 'react';
import { Send } from 'lucide-react';

interface SubscriptionChatInputBarProps {
  inputText: string;
  setInputText: (val: string) => void;
  loading: boolean;
  onSend: () => void;
}

export const SubscriptionChatInputBar: React.FC<SubscriptionChatInputBarProps> = ({
  inputText,
  setInputText,
  loading,
  onSend,
}) => (
  <footer
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      padding: '10px 14px',
      backgroundColor: '#f0f2f5',
      borderTop: '1px solid #e2e8f0',
      flexShrink: 0,
    }}
  >
    <input
      type="text"
      value={inputText}
      onChange={(e) => setInputText(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          onSend();
        }
      }}
      placeholder="Ask about licenses, renewals, or seat quotas..."
      style={{
        flex: 1,
        backgroundColor: '#ffffff',
        border: '1px solid #cbd5e1',
        borderRadius: '24px',
        padding: '10px 16px',
        fontSize: '14px',
        outline: 'none',
      }}
    />

    <button
      onClick={onSend}
      disabled={!inputText.trim() || loading}
      style={{
        width: '42px',
        height: '42px',
        borderRadius: '50%',
        backgroundColor: inputText.trim() && !loading ? '#008069' : '#94a3b8',
        color: '#ffffff',
        border: 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: inputText.trim() && !loading ? 'pointer' : 'not-allowed',
        transition: 'background-color 0.2s ease',
      }}
    >
      <Send size={18} />
    </button>
  </footer>
);
