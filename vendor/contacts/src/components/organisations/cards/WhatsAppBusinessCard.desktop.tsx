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

export const WhatsAppBusinessCardDesktop: React.FC<WhatsAppBusinessCardProps> = ({
  business,
  statutory,
  addresses,
  primaryContact,
  bankAccount,
  isPrimary,
  onEdit,
  onManageStatutory,
  onManageAddresses,
  onManageContacts,
  onSetPrimary,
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
    <div className="wa-business-card wa-business-card-desktop business-unified-master-card">
      {/* 1. Header Bar: Avatar + Sender Info + Verified Badge + Timestamp */}
      <div className="wa-business-card-header">
        <div className="wa-business-card-sender">
          <div className="wa-business-avatar">
            {business.logo_url ? (
              <img src={business.logo_url} alt="" className="wa-business-avatar-img" />
            ) : (
              <span>{initials}</span>
            )}
          </div>
          <div className="wa-business-sender-meta">
            <div className="wa-business-sender-name">
              <span>{business.trade_name || business.name}</span>
              <ShieldCheck size={16} className="wa-verified-icon" />
              {(isPrimary || business.is_primary) && (
                <span className="wa-pill-primary">
                  <Star size={11} fill="currentColor" /> Primary
                </span>
              )}
            </div>
            <div className="wa-business-sender-sub">
              {business.constitution ? business.constitution.replace(/_/g, ' ') : 'Official Registered Entity'} • {business.assigned_branch_code || 'HQ'}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {onEdit && (
            <button
              type="button"
              onClick={onEdit}
              id="btn-update-organisation"
              className="wa-btn-edit business-btn-update"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '4px 10px',
                borderRadius: '8px',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-card)',
                color: 'var(--text-primary)',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
                transition: 'all 0.15s ease',
              }}
              title="Edit Business Profile"
            >
              <Edit3 size={13} color="#2563EB" />
              <span>Edit</span>
            </button>
          )}

          {onManageContacts && (
            <button
              type="button"
              id="btn-manage-team"
              onClick={onManageContacts}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '4px 10px',
                borderRadius: '8px',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-card)',
                color: 'var(--text-primary)',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
                transition: 'all 0.15s ease',
              }}
              title="Manage Team & Primary Owner"
            >
              <Users size={13} color="#059669" />
              <span>Team</span>
            </button>
          )}

          <div className="wa-business-header-status">
            <span
              className={`wa-status-badge ${
                business.status?.toUpperCase() === 'ACTIVE' ? 'wa-status-active' : 'wa-status-pending'
              }`}
            >
              {business.status || 'ACTIVE'}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Body Details Grid */}
      <div className="wa-business-card-body">
        {/* Enterprise Identity */}
        <div className="wa-business-section">
          <div className="wa-section-title">
            <Building2 size={14} />
            <span>Company Identity</span>
          </div>
          <div className="wa-grid-2col">
            <div className="wa-data-field">
              <span className="wa-field-label">Legal Name</span>
              <span className="wa-field-value bold">{business.name || '—'}</span>
            </div>
            <div className="wa-data-field">
              <span className="wa-field-label">Trade Name</span>
              <span className="wa-field-value">{business.trade_name || business.name || '—'}</span>
            </div>
          </div>
        </div>

        {/* Statutory & Tax */}
        {(gstin || pan || statutory?.drug_license_no) && (
          <div className="wa-business-section">
            <div className="wa-section-title">
              <FileText size={14} />
              <span>Statutory & Tax Compliance</span>
            </div>
            <div className="wa-grid-2col">
              {gstin && (
                <div className="wa-data-field">
                  <span className="wa-field-label">GSTIN</span>
                  <div className="wa-copyable-value">
                    <span className="wa-field-value monospace">{gstin}</span>
                    <button
                      type="button"
                      className="wa-btn-copy"
                      onClick={() => copyToClipboard(gstin, 'GSTIN', 'gstin')}
                      title="Copy GSTIN"
                    >
                      {copiedKey === 'gstin' ? <Check size={13} color="#008069" /> : <Copy size={13} />}
                    </button>
                  </div>
                </div>
              )}
              {pan && (
                <div className="wa-data-field">
                  <span className="wa-field-label">PAN</span>
                  <div className="wa-copyable-value">
                    <span className="wa-field-value monospace">{pan}</span>
                    <button
                      type="button"
                      className="wa-btn-copy"
                      onClick={() => copyToClipboard(pan, 'PAN', 'pan')}
                      title="Copy PAN"
                    >
                      {copiedKey === 'pan' ? <Check size={13} color="#008069" /> : <Copy size={13} />}
                    </button>
                  </div>
                </div>
              )}
              {statutory?.drug_license_no && (
                <div className="wa-data-field">
                  <span className="wa-field-label">Drug License</span>
                  <span className="wa-field-value monospace">{statutory.drug_license_no}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Principal Place of Business */}
        {formattedAddress && (
          <div className="wa-business-section">
            <div className="wa-section-title">
              <MapPin size={14} />
              <span>Principal Place of Business</span>
            </div>
            <div className="wa-data-field">
              <span className="wa-field-value">{formattedAddress}</span>
            </div>
          </div>
        )}

        {/* Key Authorized Contact Person */}
        {primaryContact && (
          <div className="wa-business-section">
            <div className="wa-section-title">
              <User size={14} />
              <span>Primary Point of Contact</span>
            </div>
            <div className="wa-grid-2col">
              <div className="wa-data-field">
                <span className="wa-field-label">Contact Person</span>
                <span className="wa-field-value bold">
                  {primaryContact.first_name} {primaryContact.last_name || ''}
                  {primaryContact.designation ? ` (${primaryContact.designation})` : ''}
                </span>
              </div>
              <div className="wa-data-field">
                <span className="wa-field-label">Phone & Email</span>
                <span className="wa-field-value">
                  {primaryContact.phone_number}
                  {primaryContact.email ? ` • ${primaryContact.email}` : ''}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Bank Account */}
        {bankAccount && (
          <div className="wa-business-section">
            <div className="wa-section-title">
              <CreditCard size={14} />
              <span>Primary Settlement Account</span>
            </div>
            <div className="wa-grid-2col">
              <div className="wa-data-field">
                <span className="wa-field-label">Bank</span>
                <span className="wa-field-value bold">{bankAccount.bank_name}</span>
              </div>
              <div className="wa-data-field">
                <span className="wa-field-label">Account & IFSC</span>
                <span className="wa-field-value monospace">
                  •••• {bankAccount.account_number.slice(-4)} • {bankAccount.ifsc_code}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 3. Footer Bar: Timestamp + WhatsApp Delivery Markers */}
      <div className="wa-business-card-footer">
        <span className="wa-card-footer-text">Verified Business Card</span>
        <div className="wa-card-footer-right">
          <span className="wa-card-timestamp">Active Profile</span>
          <CheckCheck size={16} className="wa-check-icon" />
        </div>
      </div>
    </div>
  );
};
