import React from 'react';
import { X } from 'lucide-react';
import { AgentAvatar } from './AgentAvatar';
import { VerifiedBlueTick } from './VerifiedBlueTick';
import { styles } from '../pages/Home.mobile.styles';

export interface MobileAgentChooserSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectAgent: (agentId: string) => void;
}

export const MobileAgentChooserSheet: React.FC<MobileAgentChooserSheetProps> = ({
  isOpen,
  onClose,
  onSelectAgent,
}) => {
  if (!isOpen) return null;

  return (
    <>
      <div style={styles.modalBackdrop} onClick={onClose} />
      <div style={styles.modalSheet}>
        <div style={styles.modalHeaderRow}>
          <div style={styles.modalTitleGroup}>
            <div
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #007AFF 0%, #25D366 50%, #53BDEB 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFF',
                fontSize: '14px',
                fontWeight: 700,
              }}
            >
              ✦
            </div>
            <span style={styles.modalTitle}>Choose an AI Assistant</span>
          </div>
          <button
            onClick={onClose}
            type="button"
            style={{ background: 'none', border: 'none', padding: '4px', cursor: 'pointer', color: '#667781' }}
          >
            <X size={20} />
          </button>
        </div>

        <div
          onClick={() => {
            onClose();
            onSelectAgent('agent-support');
          }}
          style={styles.agentCard}
        >
          <AgentAvatar size={42} icon="🛠️" bg="rgba(37, 99, 235, 0.12)" isVerified={true} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={styles.agentHeaderRow}>
              <span style={styles.agentTitle}>Agent Support</span>
              <VerifiedBlueTick size={14} />
              <span style={styles.agentBadge}>AI</span>
            </div>
            <div style={styles.agentSubtitle}>Helpdesk Queue &amp; Ticket Triage</div>
          </div>
        </div>

        <div
          onClick={() => {
            onClose();
            onSelectAgent('agent-stock');
          }}
          style={styles.agentCard}
        >
          <AgentAvatar size={42} icon="📦" bg="rgba(0, 122, 255, 0.12)" isVerified={true} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={styles.agentHeaderRow}>
              <span style={styles.agentTitle}>Agent Stock</span>
              <VerifiedBlueTick size={14} />
              <span style={styles.agentBadge}>AI</span>
            </div>
            <div style={styles.agentSubtitle}>Live Stock &amp; Ledger Assistant</div>
          </div>
        </div>

        <div
          onClick={() => {
            onClose();
            onSelectAgent('agent-task');
          }}
          style={styles.agentCard}
        >
          <AgentAvatar size={42} icon="agent-task" bg="#FFFFFF" isVerified={true} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={styles.agentHeaderRow}>
              <span style={styles.agentTitle}>Tasks</span>
              <VerifiedBlueTick size={14} />
              <span style={styles.agentBadge}>AI</span>
            </div>
            <div style={styles.agentSubtitle}>Team Tasks &amp; Running Chat</div>
          </div>
        </div>
      </div>
    </>
  );
};
