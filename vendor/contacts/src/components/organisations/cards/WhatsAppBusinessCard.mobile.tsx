import React, { useState } from 'react';
import {
  Building2,
  ShieldCheck,
  MapPin,
  User,
  CreditCard,
  Copy,
  Check,
  CheckCheck,
  Star,
  FileText,
  Edit3,
  Users,
} from 'lucide-react';
import { WhatsAppBusinessCardProps } from './WhatsAppBusinessCard.types';
import './ProfileAgentCards.css';

export const WhatsAppBusinessCardMobile: React.FC<WhatsAppBusinessCardProps> = ({
  business,
  statutory,
  addresses,
  primaryContact,
  bankAccount,
  isPrimary,
  onEdit,
  onManageContacts,
  onCopyNotify,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyToClipboard = (text: string, label: string, key: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    onCopyNotify?.(label);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const gstin = business.gstin || statutory?.gstin || '';
  const pan = business.pan || statutory?.pan || '';
  const primaryAddr = addresses?.find((a) => a.is_default || a.type === 'BILLING') || addresses?.[0];
  const formattedAddress = primaryAddr
    ? [primaryAddr.address_line1, primaryAddr.address_line2, primaryAddr.city, primaryAddr.state, primaryAddr.postal_code]
        .filter(Boolean)
        .join(', ')
    : '';

  const initials = business.name ? business.name.substring(0, 2).toUpperCase() : 'BI';

  return (
    <div className="wa-business-card wa-business-card-mobile business-unified-master-card">
      {/* 1. Mobile Header: Avatar + Business Name + Primary Tag */}
      <div className="wa-business-card-header mobile">
        <div className="wa-business-card-sender mobile">
          <div className="wa-business-avatar mobile">
            {business.logo_url ? (
              <img src={business.logo_url} alt="" className="wa-business-avatar-img" />
            ) : (
              <span>{initials}</span>
            )}
          </div>
          <div className="wa-business-sender-meta">
            <div className="wa-business-sender-name mobile">
              <span className="truncate">{business.trade_name || business.name}</span>
              <ShieldCheck size={15} className="wa-verified-icon" />
            </div>
            <div className="wa-business-sender-sub mobile">
              {business.constitution ? business.constitution.replace(/_/g, ' ') : 'Registered Entity'}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {onEdit && (
            <button
              type="button"
              onClick={onEdit}
              id="mobile-btn-update-organisation"
              className="wa-btn-edit business-btn-update"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '3px 8px',
                borderRadius: '6px',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-card)',
                color: 'var(--text-primary)',
                fontSize: '11.5px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
              title="Edit Profile"
            >
              <Edit3 size={12} color="#2563EB" />
              <span>Edit</span>
            </button>
          )}

          {onManageContacts && (
            <button
              type="button"
              id="mobile-btn-manage-team"
              onClick={onManageContacts}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '4px 8px',
                borderRadius: '8px',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-card)',
                color: 'var(--text-primary)',
                fontSize: '11px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
              title="Manage Team & Primary Owner"
            >
              <Users size={12} color="#059669" />
              <span>Team</span>
            </button>
          )}

          {(isPrimary || business.is_primary) && (
            <span className="wa-pill-primary mobile">
              <Star size={10} fill="currentColor" /> Primary
            </span>
          )}
        </div>
      </div>

      {/* 2. Body Details (Stacked on Mobile) */}
      <div className="wa-business-card-body mobile">
        {/* Organisation Name */}
        <div className="wa-business-section mobile">
          <div className="wa-section-title mobile">
            <Building2 size={13} />
            <span>Organisation Name</span>
          </div>
          <div className="wa-field-value bold mobile">{business.name || business.trade_name || '—'}</div>
        </div>

        {/* GSTIN & PAN */}
        {(gstin || pan) && (
          <div className="wa-business-section mobile">
            <div className="wa-section-title mobile">
              <FileText size={13} />
              <span>Tax & Statutory</span>
            </div>
            <div className="wa-stack-rows">
              {gstin && (
                <div className="wa-copyable-row mobile">
                  <span className="wa-field-label mobile">GSTIN:</span>
                  <span className="wa-field-value monospace mobile">{gstin}</span>
                  <button
                    type="button"
                    className="wa-btn-copy mobile"
                    onClick={() => copyToClipboard(gstin, 'GSTIN', 'gstin')}
                  >
                    {copiedKey === 'gstin' ? <Check size={12} color="#008069" /> : <Copy size={12} />}
                  </button>
                </div>
              )}
              {pan && (
                <div className="wa-copyable-row mobile">
                  <span className="wa-field-label mobile">PAN:</span>
                  <span className="wa-field-value monospace mobile">{pan}</span>
                  <button
                    type="button"
                    className="wa-btn-copy mobile"
                    onClick={() => copyToClipboard(pan, 'PAN', 'pan')}
                  >
                    {copiedKey === 'pan' ? <Check size={12} color="#008069" /> : <Copy size={12} />}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Principal Address */}
        {formattedAddress && (
          <div className="wa-business-section mobile">
            <div className="wa-section-title mobile">
              <MapPin size={13} />
              <span>Registered Address</span>
            </div>
            <div className="wa-field-value address mobile">{formattedAddress}</div>
          </div>
        )}

        {/* POC */}
        {primaryContact && (
          <div className="wa-business-section mobile">
            <div className="wa-section-title mobile">
              <User size={13} />
              <span>Point of Contact</span>
            </div>
            <div className="wa-field-value bold mobile">
              {primaryContact.first_name} {primaryContact.last_name || ''}
              <span className="wa-field-sub mobile"> • {primaryContact.phone_number}</span>
            </div>
          </div>
        )}

        {/* Bank Account */}
        {bankAccount && (
          <div className="wa-business-section mobile">
            <div className="wa-section-title mobile">
              <CreditCard size={13} />
              <span>Bank Account</span>
            </div>
            <div className="wa-field-value monospace mobile">
              {bankAccount.bank_name} •••• {bankAccount.account_number.slice(-4)}
            </div>
          </div>
        )}
      </div>

      {/* 3. Mobile Footer */}
      <div className="wa-business-card-footer mobile">
        <span className="wa-card-footer-text mobile">Verified Profile</span>
        <div className="wa-card-footer-right mobile">
          <span className="wa-card-timestamp mobile">Active</span>
          <CheckCheck size={15} className="wa-check-icon" />
        </div>
      </div>
    </div>
  );
};
