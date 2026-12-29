import React from 'react';
import { WhatsAppIcon } from '@geeksman/core-ui';
import {
  ArrowLeft, Building2, Edit2, ExternalLink, RefreshCw, Trash2, MoreVertical, Plus, Phone, Users, MapPin, FileText, ChevronDown, ChevronUp, CreditCard, ShieldCheck, UserCheck
} from 'lucide-react';
import { styles } from './OrganisationList.desktop.styles';
import { BankAccountSectionDesktop } from '../common/BankAccountSection';

export const Organisation360HeaderAndSummary: React.FC<any> = (p) => {
  const {
    selectedOrg, setSelectedOrg, activeTab, setActiveTab, organisations, childrenMap, loadingChildren,
    openAccordions, setOpenAccordions, isBasicEditing, setIsBasicEditing, isMailingEditing, setIsMailingEditing,
    isStatutoryEditing, setIsStatutoryEditing, tempBasic, setTempBasic, tempMailing, setTempMailing,
    tempStatutory, setTempStatutory, contactsMap, licensesMap, addressesMap, groups, industries, categories,
    setShowContactDrawer, setShowLicenseDrawer, setShowAddressDrawer,
    handleDeleteOrg, handleSaveBasicAccordion, handleSaveMailingAccordion, handleSaveStatutoryAccordion,
    handleSelectOrg, getRenewalAmount, fetchData, showToast, renderField,
    onNavigate, saveOrgNameToSession, isPlatformTenant, children,
  } = p;

  return (
    <div className="fade-in" style={styles.fullWidth}>
      <div style={styles.rightWorkspace}>
          <div style={styles.rightWorkspace}>
            
            {/* Header toolbar */}
            <div style={styles.workspaceHeader}>
              <div style={styles.headerTitleGroup}>
                <button onClick={() => { setSelectedOrg(null); onNavigate('/contacts-organisations'); }} style={styles.backBtn} title="Back to Directory">
                  <ArrowLeft size={16} />
                </button>
                <div>
                  <div style={styles.breadcrumb}>
                    <span>Dashboard</span> &gt; <span>Organizations</span> &gt; <span style={styles.breadcrumbActive}>{selectedOrg.name}</span>
                  </div>
                  <h2 style={styles.workspaceTitle}>{selectedOrg.name}</h2>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={styles.headerActionsGroup}>
                <button
                  onClick={() => {
                    saveOrgNameToSession(selectedOrg.id, selectedOrg?.name);
                    const nameParam = selectedOrg?.name ? `?name=${encodeURIComponent(selectedOrg.name)}` : '';
                    onNavigate(`/contacts-organisations/${selectedOrg.id}/edit${nameParam}`);
                  }}
                  style={styles.secondaryBtn}
                >
                  <Edit2 size={16} /> <span>Edit</span>
                </button>

                <button onClick={() => { fetchData(); showToast('Data refreshed', 'success'); }} style={styles.secondaryBtn}>
                  <RefreshCw size={16} /> <span>Refresh</span>
                </button>
                <button onClick={() => handleDeleteOrg(selectedOrg.id)} style={styles.deleteSecondaryBtn}>
                  <Trash2 size={16} /> <span>Delete</span>
                </button>
                <button style={styles.secondaryBtn}>
                  <MoreVertical size={16} />
                </button>
              </div>
            </div>

            {/* Horizontal Navigation Tabs */}
            <div style={styles.tabsContainer}>
              {[
                { id: 'summary', label: 'Summary' },
                { id: 'products', label: 'Subscriptions' },
                { id: 'rewards', label: 'Reward Points' },
                { id: 'sales_orders', label: 'Orders' },
                { id: 'sales_challans', label: 'Challans' },
                { id: 'sales_invoices', label: 'Invoices' },
                { id: 'party_ledger', label: 'Party Ledger' },
                { id: 'stock_ledger', label: 'Stock & Container Ledger' },
                { id: 'leads', label: 'Leads' },
                { id: 'agencies', label: 'Company / Agency' },
                { id: 'updates', label: 'Updates' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={activeTab === tab.id ? styles.tabBtnActive : styles.tabBtnInactive}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab Workspace */}
            <div style={styles.tabWorkspaceBody}>

              {/* SUMMARY TAB */}
              {(activeTab === 'summary' || activeTab === 'details') && (
                <div style={styles.tabSummaryContainer} className="fade-in">
                  
                  {/* Compact Info Grid — Basic + Statutory merged */}
                  <div style={styles.compactInfoCard}>
                    <div style={styles.compactInfoGrid}>
                      {/* Row 1 */}
                      <div><label style={styles.infoFieldLabel}>Name</label><span style={styles.infoFieldValueBold}>{selectedOrg.name || '—'}</span></div>
                      <div><label style={styles.infoFieldLabel}>Constitution</label><span style={styles.infoFieldValue}>{selectedOrg.constitution_type || '—'}</span></div>
                      <div><label style={styles.infoFieldLabel}>Org Group</label><span style={styles.infoFieldValue}>{selectedOrg.organisation_group_name || '—'}</span></div>
                      <div><label style={styles.infoFieldLabel}>Parent Org</label>
                        {selectedOrg.parent_organisation_name && selectedOrg.parent_organisation_name !== 'Primary' ? (
                          <a href={`#/contacts-organisations/${selectedOrg.parent_organisation_id || ''}/360`}
                            onClick={(e) => {
                              e.preventDefault();
                              if (selectedOrg.parent_organisation_id) {
                                onNavigate(`/contacts-organisations/${selectedOrg.parent_organisation_id}/360`);
                              }
                            }}
                            style={styles.parentOrgLink}
                            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#f1f5f9'; e.currentTarget.style.borderColor = '#cbd5e1'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#fff'; e.currentTarget.style.borderColor = '#e2e8f0'; }}>
                            <Building2 size={12} /><span>{selectedOrg.parent_organisation_name}</span><ExternalLink size={10} style={styles.opacityHalf} />
                          </a>
                        ) : <span style={styles.infoFieldValue}>Primary</span>}
                      </div>
                      {/* Row 2 */}
                      <div><label style={styles.infoFieldLabel}>Industry</label><span style={styles.infoFieldValue}>{selectedOrg.industry_name || selectedOrg.industry || '—'}</span></div>
                      <div>
                        <label style={styles.infoFieldLabel}>Categories</label>
                        {(() => {
                          const rawCats = selectedOrg.organisation_categories || selectedOrg.organisation_category_names;
                          const cats = Array.isArray(rawCats) && rawCats.length > 0
                            ? rawCats
                            : (typeof selectedOrg.organisation_category === 'string' && selectedOrg.organisation_category !== 'N/A' && selectedOrg.organisation_category !== '—')
                              ? selectedOrg.organisation_category.split(',').map((s: string) => s.trim()).filter(Boolean)
                              : [];
                          if (cats.length === 0) {
                            return <span style={styles.infoFieldValueEmpty}>—</span>;
                          }
                          return (
                            <div style={styles.categoriesFlexWrap}>
                              {cats.map((cat: string, idx: number) => (
                                <span
                                  key={idx}
                                  style={styles.categoryPill}
                                >
                                  {cat}
                                </span>
                              ))}
                            </div>
                          );
                        })()}
                      </div>
                      <div><label style={styles.infoFieldLabel}>Business Categories</label><span style={styles.infoFieldValue}>{(Array.isArray(selectedOrg.business_categories) && selectedOrg.business_categories.length > 0) ? selectedOrg.business_categories.join(', ') : (selectedOrg.business_category_name || selectedOrg.business_category || '—')}</span></div>
                      <div><label style={styles.infoFieldLabel}>Org Type</label><span style={styles.infoFieldValue}>{selectedOrg.organisation_type_name || selectedOrg.organisation_type || '—'}</span></div>
                      {/* Row 3 */}
                      <div><label style={styles.infoFieldLabel}>GSTIN</label><span style={styles.infoFieldValueMono}>{selectedOrg.tax_number || '—'}</span></div>
                      <div><label style={styles.infoFieldLabel}>PAN</label><span style={styles.infoFieldValueMono}>{selectedOrg.registration_number || '—'}</span></div>
                      <div><label style={styles.infoFieldLabel}>Reg. Type</label>
                        <span style={styles.badgePill}>
                          {(() => { const rt = selectedOrg.reg_type || selectedOrg.registration_type; return rt && rt !== 'N/A' ? rt : 'Unregistered'; })()}
                        </span>
                      </div>
                      <div><label style={styles.infoFieldLabel}>Status</label>
                        <span style={selectedOrg.is_active ? styles.badgePillGreen : styles.badgePillRed}>
                          {selectedOrg.status || (selectedOrg.is_active ? 'Active' : 'Inactive')}
                        </span>
                      </div>
                      {/* Row 4 */}
                      <div style={styles.gridFullSpan}><label style={styles.infoFieldLabel}>Remarks</label><span style={styles.infoFieldValue}>{selectedOrg.remarks || selectedOrg.remark || '—'}</span></div>
                    </div>
                  </div>

                  {/* Contacts — clean cards */}
                  <div style={styles.contactsCardWrap}>
                    <div style={styles.contactsCardHeader}>
                      <UserCheck size={15} color="#475569" />
                      <span style={styles.contactsCardTitle}>
                        Contacts ({(contactsMap[selectedOrg.id] || []).length})
                      </span>
                    </div>
                    {!(contactsMap[selectedOrg.id] || []).length ? (
                       <div style={styles.emptyListText}>No contacts linked.</div>
                    ) : (
                      <div style={styles.contactsGrid2Col}>
                        {(contactsMap[selectedOrg.id] || []).map((contact) => (
                          <div key={contact.id} style={styles.contactCardItem} onMouseEnter={e => { e.currentTarget.style.borderColor = '#cbd5e1'; e.currentTarget.style.backgroundColor = '#ffffff'; }} onMouseLeave={e => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.backgroundColor = '#f8fafc'; }}>
                            {/* Line 1: Name Badge */}
                            <div>
                              <a href={`#/crm/customer/${contact.id}/360`}
                                style={styles.contactNameLinkSummary}
                                onMouseEnter={(e) => { e.currentTarget.style.color = '#4f46e5'; }}
                                onMouseLeave={(e) => { e.currentTarget.style.color = '#1e293b'; }}>
                                <UserCheck size={13} color="#64748b" />
                                <span>{contact.fullName || 'N/A'}</span>
                                <ExternalLink size={10} style={styles.opacityHalf} />
                              </a>
                            </div>

                            {/* Line 2: Designation & Dept */}
                            {(contact.designation || contact.department) && (
                              <div style={styles.contactMetaRow}>
                                {contact.designation && (
                                  <span style={styles.contactDesignationText}>
                                    {contact.designation}
                                  </span>
                                )}
                                {contact.designation && contact.department && <span style={styles.contactBulletMuted}>•</span>}
                                {contact.department && (
                                  <span style={styles.contactDeptBadge}>
                                    {contact.department}
                                  </span>
                                )}
                              </div>
                            )}

                            {/* Line 3: Phone & Quick Actions */}
                            {contact.mobileNo && (
                              <div style={styles.contactPhoneRow}>
                                <span style={styles.contactPhoneMono}>{contact.mobileNo}</span>
                                <div style={styles.contactActionsRow}>
                                  <a href={`tel:${contact.mobileNo}`} onClick={e => e.stopPropagation()} style={styles.callIconBtnSmall} onMouseEnter={e => e.currentTarget.style.backgroundColor = '#dbeafe'} onMouseLeave={e => e.currentTarget.style.backgroundColor = '#eff6ff'} title="Call Contact">
                                    <Phone size={10} />
                                  </a>
                                  <a href={`https://wa.me/${contact.mobileNo.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()} style={styles.waIconBtnSmall} onMouseEnter={e => e.currentTarget.style.backgroundColor = '#dcfce7'} onMouseLeave={e => e.currentTarget.style.backgroundColor = '#f0fdf4'} title="WhatsApp Contact">
                                    <WhatsAppIcon size={10} />
                                  </a>
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Child Organisations — clean cards */}
                  <div style={styles.contactsCardWrap}>
                    <style>{`
                      @keyframes childOrgSpin {
                        0% { transform: rotate(0deg); }
                        100% { transform: rotate(360deg); }
                      }
                      @keyframes childOrgPulse {
                        0%, 100% { opacity: 0.45; }
                        50% { opacity: 0.9; }
                      }
                    `}</style>
                    <div style={styles.cardHeaderFlexBetween}>
                      <div style={styles.flexAlignCenterGap8}>
                        <Building2 size={15} color="#475569" />
                        <span style={styles.contactsCardTitle}>
                          Child Organisations ({(childrenMap?.[selectedOrg.id] || []).length})
                        </span>
                      </div>
                      {loadingChildren && (
                        <span
                          style={styles.childOrgSpinner}
                          title="Loading..."
                        />
                      )}
                    </div>
                    {loadingChildren && !(childrenMap?.[selectedOrg.id] || []).length ? (
                      <div style={styles.contactsGrid2Col}>
                        {[1, 2].map(k => (
                          <div
                            key={k}
                            style={styles.skeletonChildCard}
                          >
                            <div style={styles.flexBetweenAlignCenter}>
                              <div style={styles.skeletonBar1} />
                              <div style={styles.skeletonBar2} />
                            </div>
                            <div style={styles.flexGap6}>
                              <div style={styles.skeletonBar3} />
                              <div style={styles.skeletonBar4} />
                            </div>
                            <div style={styles.skeletonBar5} />
                          </div>
                        ))}
                      </div>
                    ) : !(childrenMap?.[selectedOrg.id] || []).length ? (
                      <div style={styles.emptyListText}>No child organisations linked.</div>
                    ) : (
                      <div style={styles.contactsGrid2Col}>
                        {(childrenMap?.[selectedOrg.id] || []).map((child: any) => (
                          <div
                            key={child.id}
                            style={styles.childOrgCard}
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleSelectOrg(child);
                            }}
                            onMouseEnter={e => {
                              e.currentTarget.style.borderColor = '#93c5fd';
                              e.currentTarget.style.backgroundColor = '#ffffff';
                              e.currentTarget.style.boxShadow = '0 2px 4px rgba(59,130,246,0.08)';
                            }}
                            onMouseLeave={e => {
                              e.currentTarget.style.borderColor = '#e2e8f0';
                              e.currentTarget.style.backgroundColor = '#f8fafc';
                              e.currentTarget.style.boxShadow = 'none';
                            }}
                            title="Click to view this child organisation"
                          >
                            {/* Line 1: Child Name & Code */}
                            <div style={styles.flexBetweenAlignCenter}>
                              <div style={styles.childOrgNameWrap}>
                                <Building2 size={13} color="#3b82f6" />
                                <span style={styles.childOrgNameText}>{child.name || 'Unnamed Organisation'}</span>
                              </div>
                              <div style={styles.flexAlignCenterGap6}>
                                {(child.code || child.organisation_code) && (
                                  <span style={styles.childOrgBadgeCode}>
                                    #{child.code || child.organisation_code}
                                  </span>
                                )}
                                <a
                                  href={`#/contacts-organisations/${child.id}/edit${child.name ? `?name=${encodeURIComponent(child.name)}` : ''}`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    try {
                                      if (child.name) sessionStorage.setItem('org_name_' + child.id, child.name);
                                    } catch (_) {}
                                  }}
                                  title="Edit Child Organisation"
                                  style={styles.childOrgActionLink}
                                >
                                  <ExternalLink size={12} />
                                </a>
                              </div>
                            </div>

                            {/* Line 2: Type, Business Category, Status */}
                            <div style={styles.childOrgTagsRow}>
                              {(child.organisation_type_name || child.organisation_type) && (
                                <span style={styles.childOrgGroupBadge}>
                                  {child.organisation_type_name || child.organisation_type}
                                </span>
                              )}
                              {((Array.isArray(child.business_categories) && child.business_categories.length > 0) || child.business_category_name || child.business_category) && (
                                <span style={styles.childOrgTypeBadge}>
                                  {(Array.isArray(child.business_categories) && child.business_categories.length > 0) ? child.business_categories.join(', ') : (child.business_category_name || child.business_category)}
                                </span>
                              )}
                              <span style={child.is_active ? styles.badgePillGreen : styles.badgePillRed}>
                                {child.status || (child.is_active !== false ? 'Active' : 'Inactive')}
                              </span>
                            </div>

                            {/* Line 3: GSTIN / Primary Contact if available */}
                            {(child.tax_number || child.gstin || child.primary_contact_name || child.primary_contact_phone) && (
                              <div style={styles.childOrgMetaRow}>
                                {(child.tax_number || child.gstin) && (
                                  <span>GST: <strong style={styles.strongMutedDark}>{child.tax_number || child.gstin}</strong></span>
                                )}
                                {(child.primary_contact_name || child.primary_contact_phone) && (
                                  <span>• Contact: <strong style={styles.strongMutedDark}>{child.primary_contact_name || child.primary_contact_phone}</strong></span>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Addresses Card */}
                  <div style={styles.accordionItem}>
                    <div style={styles.accordionHeader}>
                      <h4 style={styles.accordionTitle}>Addresses</h4>
                    </div>
                    <div style={styles.accordionContent}>
                      {!(addressesMap[selectedOrg.id] || []).length ? (
                        <div style={styles.emptyListText}>No addresses linked to this organisation.</div>
                      ) : (
                        <div style={styles.grid2Col}>
                          {(addressesMap[selectedOrg.id] || []).map(addr => (
                            <div key={addr.id} style={styles.addressCard}>
                              <span style={styles.addressTypeBadge}>
                                {addr.type || 'Address'}
                              </span>
                              <span style={styles.addressLineText}>{addr.addressLine}</span>
                              {addr.area && <span style={styles.addressSubText}>{addr.area}</span>}
                              <span style={styles.addressSubText}>
                                {addr.city}, {addr.state} - {addr.pin}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Bank Information Section */}
                  <div style={styles.marginTop1rem}>
                    <BankAccountSectionDesktop
                      entityType="ORGANISATION"
                      entityId={selectedOrg.id}
                      defaultAccountHolderName={selectedOrg.name}
                    />
                  </div>

                </div>
              )}
          {children}
        </div>
      </div>
    </div>
  </div>
  );
};
