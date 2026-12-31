import React from 'react';
import {
  Building2,
  FileText,
  FileCheck,
  MapPin,
  User,
  CreditCard,
  ShieldCheck,
  CheckCircle,
  Star,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { resolveMediaUrl } from '@geeksman/core-ui';
import { UnifiedOrganisationCardProps } from './UnifiedOrganisationCard';
import { UnifiedOrganisationCardEditDesktop } from './UnifiedOrganisationCardEdit.desktop';
import type { UseUnifiedOrganisationCardReturn } from './useUnifiedOrganisationCard';
import '../BusinessWorkspace/BusinessWorkspace.css';

export const UnifiedOrganisationCardDesktopView: React.FC<
  UnifiedOrganisationCardProps & { state: UseUnifiedOrganisationCardReturn }
> = ({ business, isEditing = false, onSetPrimary, state: card }) => {
  const {
    safeAddresses,
    safeContacts,
    safeBankAccounts,
    safeDocuments,
    primaryAddress,
    primaryContact,
    primaryBank,
  } = card;

  if (isEditing) {
    return <UnifiedOrganisationCardEditDesktop state={card} />;
  }

  // 2. VIEW MODE (Single Unified Master Card)
  return (
    <div className="business-unified-master-card">
      {/* Header Banner: Identity & Primary Status */}
      <div className="business-master-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          {(business.logo_url || business.logo) ? (
            <img
              src={resolveMediaUrl(business.logo_url || business.logo)}
              alt={business.name}
              style={{
                width: 52,
                height: 52,
                borderRadius: 14,
                objectFit: 'contain',
                backgroundColor: 'var(--bg-card, white)',
                border: business.is_primary ? '2px solid var(--primary)' : '1px solid var(--border-color)',
                padding: 2,
                flexShrink: 0,
              }}
            />
          ) : (
            <div className={`business-avatar-badge ${business.is_primary ? 'primary' : ''}`} style={{ width: 52, height: 52, fontSize: 20 }}>
              {business.name ? business.name.charAt(0).toUpperCase() : 'B'}
            </div>
          )}

          <div>
            <div className="business-ribbon-title" style={{ fontSize: 18 }}>
              <span>{business.trade_name || business.name}</span>
              <ShieldCheck size={20} color="var(--primary, #008069)" />
            </div>
            <div className="business-ribbon-sub" style={{ fontSize: 13, marginTop: 4 }}>
              {business.name !== business.trade_name && (
                <span style={{ fontWeight: 600 }}>{business.name} • </span>
              )}
              {business.constitution ? <span>{business.constitution}</span> : null}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {business.is_primary ? (
            <span className="business-pill-badge primary" style={{ padding: '6px 12px', fontSize: 12 }}>
              <CheckCircle size={14} /> Primary Organisation
            </span>
          ) : null}
        </div>
      </div>

      {/* Section 1: Statutory & Tax Licenses */}
      <div className="business-master-section">
        <div className="business-section-title">
          <FileText size={16} color="var(--primary, #008069)" />
          <span>Statutory & Tax Identification</span>
        </div>
        <div className="business-form-grid-2">
          <div className="business-view-field">
            <span className="business-field-label">GSTIN Identification</span>
            <div className="business-view-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              {business.gstin ? (
                <>
                  <span style={{ fontWeight: 700, letterSpacing: '0.04em' }}>{business.gstin}</span>
                  <span className="business-pill-badge gst">Verified</span>
                </>
              ) : (
                <span className="business-pill-badge">Unregistered</span>
              )}
            </div>
          </div>

          <div className="business-view-field">
            <span className="business-field-label">Permanent Account Number (PAN)</span>
            <div className="business-view-value">
              {business.pan || (business.gstin && business.gstin.length === 15 ? business.gstin.substring(2, 12) : '—')}
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: Registered Office Address */}
      <div className="business-master-section">
        <div className="business-section-title">
          <MapPin size={16} color="var(--primary, #008069)" />
          <span>Registered Office Address</span>
        </div>
        <div className="business-view-field">
          {primaryAddress ? (
            <div className="business-view-value">
              <div>{primaryAddress.address_line1}</div>
              {primaryAddress.address_line2 && (
                <div>{primaryAddress.address_line2}</div>
              )}
              <div className="business-text-muted" style={{ marginTop: 2 }}>
                {[primaryAddress.city, primaryAddress.district, primaryAddress.state, primaryAddress.postal_code].filter(Boolean).join(', ')}
              </div>
            </div>
          ) : (
            <div className="business-view-empty">
              No registered office address configured. Click Update to add.
            </div>
          )}
          {safeAddresses.length > 1 && (
            <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span className="business-field-label" style={{ fontSize: 11, fontWeight: 600 }}>Additional Addresses ({safeAddresses.length - 1})</span>
              {safeAddresses.filter(a => a !== primaryAddress).map((addr, idx) => (
                <div key={addr.id || idx} style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>[{addr.type || 'BRANCH'}]:</span> {addr.address_line1}, {[addr.city, addr.state, addr.postal_code].filter(Boolean).join(', ')}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Section 3: Primary Contact Person */}
      <div className="business-master-section">
        <div className="business-section-title">
          <User size={16} color="var(--primary, #008069)" />
          <span>Primary Authorized Signatory / Contact Person</span>
        </div>
        <div className="business-form-grid-3">
          <div className="business-view-field">
            <span className="business-field-label">Name</span>
            <div className="business-view-value">
              {primaryContact?.first_name ||
                (primaryContact as any)?.name ||
                business.primary_contact_name ||
                '—'}
            </div>
          </div>
          <div className="business-view-field">
            <span className="business-field-label">Mobile Phone</span>
            <div className="business-view-value">
              {primaryContact?.phone_number ||
                (primaryContact as any)?.phone ||
                business.primary_contact_phone ||
                '—'}
            </div>
          </div>
          <div className="business-view-field">
            <span className="business-field-label">Email</span>
            <div className="business-view-value">
              {primaryContact?.email ||
                business.primary_contact_email ||
                '—'}
            </div>
          </div>
        </div>
      </div>

      {/* Section 4: Settlement Bank Account */}
      <div className="business-master-section">
        <div className="business-section-title">
          <CreditCard size={16} color="var(--primary, #008069)" />
          <span>Settlement & Billing Bank Account</span>
        </div>
        <div className="business-form-grid-3">
          <div className="business-view-field">
            <span className="business-field-label">Bank Name</span>
            <div className="business-view-value">
              {primaryBank?.bank_name || '—'}
            </div>
          </div>
          <div className="business-view-field">
            <span className="business-field-label">Account Number</span>
            <div className="business-view-value">
              {primaryBank?.account_number
                ? `•••• •••• ${primaryBank.account_number.slice(-4)}`
                : '—'}
            </div>
          </div>
          <div className="business-view-field">
            <span className="business-field-label">IFSC Code</span>
            <div className="business-view-value">
              {primaryBank?.ifsc_code || '—'}
            </div>
          </div>
        </div>
      </div>

      {/* Section 5: Legal & Statutory Documents */}
      <div className="business-master-section" style={{ borderBottom: 'none' }}>
        <div className="business-section-title">
          <FileCheck size={16} color="var(--primary, #008069)" />
          <span>Legal & Statutory Documents</span>
        </div>
        {safeDocuments.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12, marginTop: 8 }}>
            {safeDocuments.map((doc, idx) => (
              <div
                key={doc.id || idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  borderRadius: 10,
                  border: '1px solid var(--border-color)',
                  backgroundColor: 'var(--bg-subtle)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <FileText size={18} color="var(--primary, #008069)" style={{ flexShrink: 0 }} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 13, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                      {doc.name || 'Document'}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                      <span className="business-pill-badge" style={{ fontSize: 10, padding: '2px 6px' }}>
                        {doc.document_type || (doc as any).doc_type || 'Statutory'}
                      </span>
                      {(doc.number || (doc as any).reference_number) && (
                        <span>• #{doc.number || (doc as any).reference_number}</span>
                      )}
                    </div>
                  </div>
                </div>
                {(doc.file_url || doc.file_id) && (
                  <a
                    href={resolveMediaUrl(doc.file_url || doc.file_id || '')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="business-pill-badge"
                    style={{ fontSize: 11, textDecoration: 'none', color: 'var(--primary)', cursor: 'pointer', flexShrink: 0 }}
                  >
                    View
                  </a>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="business-view-empty">
            No statutory documents uploaded. Click Update to add.
          </div>
        )}
      </div>
    </div>
  );
};
