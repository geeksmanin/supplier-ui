import React from 'react';

const DESKTOP_STYLES = `
@keyframes pd-desk-fade-up {
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes pd-desk-shimmer {
  0%   { background-position: -600px 0; }
  100% { background-position:  600px 0; }
}
@keyframes pd-desk-tab-in {
  from { opacity: 0; transform: translateY(6px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes pd-desk-img-fade {
  from { opacity: 0; transform: scale(0.98); }
  to   { opacity: 1; transform: scale(1); }
}
.pd-desk-fade-up { animation: pd-desk-fade-up 0.32s cubic-bezier(0.22, 1, 0.36, 1) both; }
.pd-desk-tab-in  { animation: pd-desk-tab-in  0.22s cubic-bezier(0.22, 1, 0.36, 1) both; }
.pd-desk-img-fade { animation: pd-desk-img-fade 0.25s cubic-bezier(0.25, 0.1, 0.25, 1) both; }
.pd-desk-shimmer {
  background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
  background-size: 600px 100%;
  animation: pd-desk-shimmer 1.4s infinite cubic-bezier(0.25, 0.1, 0.25, 1);
  border-radius: 6px;
}

/* Layout */
.pd-desk-root { height: 100vh; display: flex; flex-direction: column; font-family: Inter, system-ui, sans-serif; background-color: #f8fafc; overflow: hidden; }
.pd-desk-header { background-color: #ffffff; z-index: 50; padding: 0.75rem 1.5rem; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.01); flex-shrink: 0; }
.pd-desk-breadcrumb { font-size: 0.75rem; color: #6b7280; display: flex; gap: 0.3rem; align-items: center; }
.pd-desk-breadcrumb-link { cursor: pointer; }
.pd-desk-breadcrumb-cur { font-weight: 600; color: #111827; }
.pd-desk-title-h2 { font-size: 1.25rem; font-weight: 800; margin: 0.15rem 0 0 0; color: #0f172a; }
.pd-desk-header-actions { display: flex; gap: 0.5rem; flex-shrink: 0; align-items: center; }
.pd-desk-btn-back { padding: 0.4rem 1rem; font-size: 0.8rem; white-space: nowrap; }
.pd-desk-btn-edit { padding: 0.4rem 1.25rem; font-size: 0.8rem; white-space: nowrap; background-color: #6366f1; border-color: #6366f1; }

/* Tabs */
.pd-desk-tabs { display: flex; gap: 1.5rem; border-bottom: 1px solid #e2e8f0; padding: 0 1.5rem; background-color: #ffffff; overflow-x: auto; flex-shrink: 0; }
.pd-desk-tab-btn { padding: 0.75rem 0.25rem; border: none; background: none; border-bottom: 2px solid transparent; color: #64748b; font-weight: 600; font-size: 0.85rem; cursor: pointer; white-space: nowrap; transition: color 0.18s cubic-bezier(0.25, 0.1, 0.25, 1), border-color 0.18s cubic-bezier(0.25, 0.1, 0.25, 1); }
.pd-desk-tab-btn-active { border-bottom: 2px solid #6366f1; color: #6366f1; }

/* Body Content */
.pd-desk-content { flex: 1; overflow-y: auto; padding: 1.5rem; display: flex; flex-direction: column; gap: 1.5rem; }
.pd-desk-grid-layout { display: grid; grid-template-columns: 2fr 1fr; gap: 1.5rem; }
.pd-desk-col { display: flex; flex-direction: column; gap: 1.5rem; }

/* Card & Elements */
.pd-desk-card { background-color: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; padding: 1.5rem; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04); display: flex; flex-direction: column; gap: 1rem; text-align: left; }
.pd-desk-title { font-size: 0.9rem; font-weight: 700; color: #0f172a; margin: 0; border-bottom: 1px solid #f1f5f9; padding-bottom: 0.5rem; }
.pd-desk-label { font-size: 0.78rem; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 0.025em; }
.pd-desk-val { font-size: 0.9rem; font-weight: 500; color: #1e293b; margin-top: 0.2rem; }
.pd-desk-val-name { font-size: 1.05rem; font-weight: 700; color: #0f172a; }
.pd-desk-val-mrp { font-size: 1.1rem; font-weight: 700; color: #0f172a; }
.pd-desk-val-sale { font-size: 1.1rem; font-weight: 700; color: #16a34a; }
.pd-desk-desc { border-top: 1px solid #f1f5f9; padding-top: 0.75rem; margin-top: 0.25rem; }
.pd-desk-desc-content { line-height: 1.6; color: #475569; }
.pd-desk-tags-wrap { display: flex; gap: 0.35rem; flex-wrap: wrap; margin-top: 0.5rem; }
.pd-desk-tag { display: inline-flex; align-items: center; padding: 0.25rem 0.6rem; border-radius: 6px; font-size: 0.75rem; font-weight: 600; background-color: #f1f5f9; color: #475569; }
.pd-desk-badge-blue { display: inline-flex; align-items: center; padding: 0.25rem 0.6rem; border-radius: 9999px; font-size: 0.75rem; font-weight: 600; background-color: #e0f2fe; color: #0369a1; }
.pd-desk-badge-active { display: inline-flex; align-items: center; padding: 0.25rem 0.6rem; border-radius: 9999px; font-size: 0.75rem; font-weight: 600; background-color: #ecfdf5; color: #047857; }
.pd-desk-badge-inactive { display: inline-flex; align-items: center; padding: 0.25rem 0.6rem; border-radius: 9999px; font-size: 0.75rem; font-weight: 600; background-color: #fef2f2; color: #b91c1c; }

/* Grids */
.pd-desk-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem 1rem; }
.pd-desk-grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1.25rem; }
.pd-desk-tracking-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1rem; border-top: 1px solid #f1f5f9; padding-top: 1rem; margin-top: 0.25rem; }
.pd-desk-tracking-item { display: flex; align-items: center; gap: 0.4rem; }
.pd-desk-tracking-dot-on { color: #16a34a; }
.pd-desk-tracking-dot-off { color: #94a3b8; }
.pd-desk-tracking-text { font-size: 0.85rem; font-weight: 600; color: #334155; }

/* Image Gallery */
.pd-desk-img-wrap { display: flex; flex-direction: column; gap: 1rem; align-items: center; }
.pd-desk-img-box { width: 100%; height: 240px; background-color: #f8fafc; border-radius: 8px; overflow: hidden; display: flex; align-items: center; justify-content: center; border: 1px solid #e2e8f0; cursor: zoom-in; position: relative; }
.pd-desk-img-main { max-width: 100%; max-height: 100%; object-fit: contain; }
.pd-desk-zoom-badge { position: absolute; bottom: 8px; right: 8px; background-color: rgba(15, 23, 42, 0.75); color: #ffffff; padding: 4px 8px; border-radius: 6px; font-size: 0.75rem; font-weight: 600; display: flex; align-items: center; gap: 4px; backdrop-filter: blur(4px); pointer-events: none; }
.pd-desk-thumbs-row { display: flex; gap: 0.5rem; flex-wrap: wrap; justify-content: center; }
.pd-desk-thumb { width: 48px; height: 48px; border-radius: 6px; overflow: hidden; border: 1px solid #cbd5e1; cursor: pointer; display: flex; align-items: center; justify-content: center; background-color: #ffffff; transition: transform 0.15s cubic-bezier(0.25, 0.1, 0.25, 1), border-color 0.15s cubic-bezier(0.25, 0.1, 0.25, 1); }
.pd-desk-thumb-active { border: 2px solid #6366f1; transform: scale(1.08); }
.pd-desk-thumb-img { max-width: 100%; max-height: 100%; object-fit: cover; }
.pd-desk-no-media { padding: 2rem; background-color: #f8fafc; border-radius: 8px; border: 1px dashed #cbd5e1; text-align: center; color: #64748b; font-size: 0.8rem; }

/* Tables */
.pd-desk-table-wrap { overflow-x: auto; }
.pd-desk-table { width: 100%; border-collapse: collapse; font-size: 0.85rem; }
.pd-desk-th { padding: 0.75rem 0.5rem; border-bottom: 1px solid #e2e8f0; color: #64748b; font-weight: 600; text-align: left; }
.pd-desk-th-right { padding: 0.75rem 0.5rem; border-bottom: 1px solid #e2e8f0; color: #64748b; font-weight: 600; text-align: right; }
.pd-desk-tr { border-bottom: 1px solid #f1f5f9; color: #334155; }
.pd-desk-td { padding: 0.75rem 0.5rem; }
.pd-desk-td-bold { padding: 0.75rem 0.5rem; font-weight: 600; }
.pd-desk-td-green { padding: 0.75rem 0.5rem; color: #16a34a; font-weight: 600; }
.pd-desk-td-muted { padding: 0.75rem 0.5rem; color: #64748b; }
.pd-desk-td-right { padding: 0.75rem 0.5rem; text-align: right; }
.pd-desk-btn-trash { background: none; border: none; color: #ef4444; cursor: pointer; padding: 0.2rem; transition: opacity 0.15s cubic-bezier(0.25, 0.1, 0.25, 1); }
.pd-desk-not-found { font-size: 1.15rem; color: #ef4444; font-weight: 700; }
.pd-desk-attr-tag { font-size: 0.75rem; color: #4f46e5; font-weight: 500; }
.pd-desk-sub-heading { font-weight: 700; color: #4f46e5; }
.pd-desk-resource-chip { display: inline-flex; align-items: center; padding: 0.15rem 0.45rem; border-radius: 6px; background-color: #e0e7ff; color: #3730a3; font-size: 0.72rem; font-weight: 600; }
.pd-desk-btn-associate { display: flex; align-items: center; gap: 0.25rem; padding: 0.35rem 0.75rem; font-size: 0.8rem; background-color: #6366f1; border-color: #6366f1; }
.pd-desk-addon-name { font-size: 0.85rem; font-weight: 600; color: #1e293b; }

/* Addon Drawer */
.pd-desk-drawer { position: fixed; top: 0; right: 0; width: 450px; height: 100vh; background-color: #ffffff; box-shadow: -4px 0 24px rgba(0,0,0,0.12); z-index: 999; display: flex; flex-direction: column; font-family: Inter, system-ui, sans-serif; border-left: 1px solid #cbd5e1; animation: pd-desk-fade-up 0.25s cubic-bezier(0.22, 1, 0.36, 1) both; }
.pd-desk-drawer-header { display: flex; justify-content: space-between; align-items: center; padding: 1rem 1.5rem; border-bottom: 1px solid #e2e8f0; }
.pd-desk-drawer-title { margin: 0; font-size: 1.1rem; font-weight: 800; color: #0f172a; }
.pd-desk-drawer-close { background: none; border: none; cursor: pointer; color: #64748b; }
.pd-desk-drawer-body { padding: 1rem 1.5rem; flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 1rem; }
.pd-desk-search-box { display: flex; gap: 0.5rem; border: 1px solid #cbd5e1; border-radius: 8px; padding: 0.4rem 0.75rem; align-items: center; }
.pd-desk-search-input { border: none; outline: none; width: 100%; font-size: 0.85rem; }
.pd-desk-drawer-list { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 0.5rem; }
.pd-desk-addon-row { display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem; border: 1px solid #cbd5e1; border-radius: 8px; cursor: pointer; transition: background-color 0.15s cubic-bezier(0.25, 0.1, 0.25, 1); }
.pd-desk-drawer-footer { display: flex; gap: 0.75rem; padding: 1rem 1.5rem; border-top: 1px solid #e2e8f0; background-color: #f8fafc; }
`;

export function injectDesktopStyles() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('product-detail-desk-styles')) return;
  const el = document.createElement('style');
  el.id = 'product-detail-desk-styles';
  el.textContent = DESKTOP_STYLES;
  document.head.appendChild(el);
}

export const DeskSk: React.FC<{ w?: string; h?: string; className?: string }> = ({ w = '100%', h = '1rem', className = '' }) => (
  <div className={`pd-desk-shimmer ${className}`} style={{ width: w, height: h }} />
);

export const ProductDetailDesktopSkeleton: React.FC = () => (
  <div className="pd-desk-root">
    <div className="pd-desk-header">
      <div className="pd-desk-col" style={{ gap: '0.4rem' }}>
        <DeskSk w="160px" h="0.75rem" />
        <DeskSk w="220px" h="1.4rem" />
      </div>
      <div className="pd-desk-header-actions">
        <DeskSk w="70px" h="2rem" />
        <DeskSk w="100px" h="2rem" />
      </div>
    </div>
    <div className="pd-desk-tabs" style={{ paddingTop: '0.75rem' }}>
      {[120, 90, 80, 110].map((w, i) => (
        <DeskSk key={i} w={`${w}px`} h="0.85rem" className="pd-desk-tab-btn" />
      ))}
    </div>
    <div className="pd-desk-content pd-desk-grid-layout">
      <div className="pd-desk-col">
        <div className="pd-desk-card">
          <DeskSk w="40%" h="1rem" />
          <div className="pd-desk-grid-2">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="pd-desk-col" style={{ gap: '0.35rem' }}>
                <DeskSk w="55%" h="0.7rem" />
                <DeskSk w="80%" h="1rem" />
              </div>
            ))}
          </div>
        </div>
        <div className="pd-desk-card">
          <DeskSk w="30%" h="1rem" />
          <div className="pd-desk-grid-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="pd-desk-col" style={{ gap: '0.35rem' }}>
                <DeskSk w="60%" h="0.7rem" />
                <DeskSk w="70%" h="1.2rem" />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="pd-desk-card">
        <DeskSk w="40%" h="1rem" />
        <DeskSk w="100%" h="240px" />
      </div>
    </div>
  </div>
);
