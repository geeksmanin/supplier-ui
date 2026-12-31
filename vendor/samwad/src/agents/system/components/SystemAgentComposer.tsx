import React from 'react';
import { Send } from 'lucide-react';

interface SystemAgentComposerProps {
  inputText: string;
  onChangeInput: (val: string) => void;
  onSubmit: (e?: React.FormEvent) => void;
}

export const SystemAgentComposer: React.FC<SystemAgentComposerProps> = ({
  inputText,
  onChangeInput,
  onSubmit,
}) => {
  return (
    <form
      onSubmit={onSubmit}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '8px 12px',
        backgroundColor: '#F0F2F5',
        borderTop: '1px solid #E9EDEF',
      }}
    >
      <input
        type="text"
        value={inputText}
        onChange={(e) => onChangeInput(e.target.value)}
        placeholder="Ask Samvad Assistant or type command (e.g. branch, font, version)..."
        style={{
          flex: 1,
          padding: '9px 14px',
          borderRadius: 20,
          border: 'none',
          outline: 'none',
          fontSize: '0.86rem',
          backgroundColor: '#FFFFFF',
          boxShadow: '0 1px 2px rgba(0,0,0,0.06)',
        }}
      />
      <button
        type="submit"
        style={{
          width: 36,
          height: 36,
          borderRadius: '50%',
          backgroundColor: '#008069',
          border: 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: '0 2px 4px rgba(0, 128, 105, 0.3)',
        }}
        title="Send command"
      >
        <Send size={16} color="#FFFFFF" />
      </button>
    </form>
  );
};
