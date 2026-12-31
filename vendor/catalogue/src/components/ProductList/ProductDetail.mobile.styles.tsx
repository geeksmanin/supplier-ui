import React from 'react';

const MOBILE_STYLES = `
@keyframes pd-mob-fade-up {
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes pd-mob-shimmer {
  0%   { background-position: -400px 0; }
  100% { background-position:  400px 0; }
}
@keyframes pd-mob-tab-in {
  from { opacity: 0; transform: translateY(4px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes pd-mob-img-fade {
  from { opacity: 0; transform: scale(0.97); }
  to   { opacity: 1; transform: scale(1); }
}
@keyframes pd-mob-sheet-up {
  from { transform: translateY(100%); }
  to   { transform: translateY(0); }
}
.pd-mob-fade-up  { animation: pd-mob-fade-up 0.28s cubic-bezier(0.22, 1, 0.36, 1) both; }
.pd-mob-tab-in   { animation: pd-mob-tab-in  0.2s cubic-bezier(0.22, 1, 0.36, 1) both; }
.pd-mob-img-fade { animation: pd-mob-img-fade 0.22s cubic-bezier(0.25, 0.1, 0.25, 1) both; }
.pd-mob-sheet-up { animation: pd-mob-sheet-up 0.26s cubic-bezier(0.22, 1, 0.36, 1) both; }
.pd-mob-shimmer {
  background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
  background-size: 400px 100%;
  animation: pd-mob-shimmer 1.4s infinite cubic-bezier(0.25, 0.1, 0.25, 1);
  border-radius: 6px;
}

/* Layout */
.pd-mob-root { height: 100vh; display: flex; flex-direction: column; font-family: Inter, system-ui, sans-serif; background-color: #f8fafc; overflow: hidden; }
.pd-mob-header { background-color: #ffffff; z-index: 50; padding: 0.65rem 1rem; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center; flex-shrink: 0; }
.pd-mob-header-left { display: flex; align-items: center; gap: 0.6rem; min-width: 0; }
.pd-mob-btn-back { background: none; border: none; padding: 0.25rem; color: #475569; display: flex; align-items: center; cursor: pointer; }
.pd-mob-header-title { font-size: 1.05rem; font-weight: 800; margin: 0; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pd-mob-header-sub { font-size: 0.72rem; color: #64748b; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pd-mob-btn-edit { padding: 0.35rem 0.85rem; font-size: 0.78rem; display: flex; align-items: center; gap: 0.3rem; background-color: #6366f1; border-color: #6366f1; }

/* Tabs */
.pd-mob-tabs { display: flex; gap: 1rem; border-bottom: 1px solid #e2e8f0; padding: 0 1rem; background-color: #ffffff; overflow-x: auto; flex-shrink: 0; -webkit-overflow-scrolling: touch; }
.pd-mob-tab-btn { padding: 0.65rem 0.2rem; border: none; background: none; border-bottom: 2px solid transparent; color: #64748b; font-weight: 600; font-size: 0.82rem; cursor: pointer; white-space: nowrap; transition: color 0.15s cubic-bezier(0.25, 0.1, 0.25, 1), border-color 0.15s cubic-bezier(0.25, 0.1, 0.25, 1); }
.pd-mob-tab-btn-active { border-bottom: 2px solid #6366f1; color: #6366f1; }

/* Content Area */
.pd-mob-content { flex: 1; overflow-y: auto; padding: 1rem; padding-bottom: 5rem; display: flex; flex-direction: column; gap: 1rem; -webkit-overflow-scrolling: touch; }
.pd-mob-col { display: flex; flex-direction: column; gap: 1rem; }

/* Card & Typography */
.pd-mob-card { background-color: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; padding: 1.25rem; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04); display: flex; flex-direction: column; gap: 0.85rem; text-align: left; }
.pd-mob-title { font-size: 0.9rem; font-weight: 700; color: #0f172a; margin: 0; border-bottom: 1px solid #f1f5f9; padding-bottom: 0.4rem; }
.pd-mob-label { font-size: 0.72rem; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 0.025em; }
.pd-mob-val { font-size: 0.88rem; font-weight: 500; color: #1e293b; margin-top: 0.15rem; }
.pd-mob-val-name { font-size: 0.98rem; font-weight: 700; color: #0f172a; }
.pd-mob-val-mrp { font-size: 1rem; font-weight: 700; color: #0f172a; }
.pd-mob-val-sale { font-size: 1rem; font-weight: 700; color: #16a34a; }
.pd-mob-desc { border-top: 1px solid #f1f5f9; padding-top: 0.6rem; margin-top: 0.2rem; }
.pd-mob-desc-content { line-height: 1.5; color: #475569; font-size: 0.84rem; }
.pd-mob-tags-wrap { display: flex; gap: 0.3rem; flex-wrap: wrap; margin-top: 0.3rem; }
.pd-mob-tag { display: inline-flex; align-items: center; padding: 0.2rem 0.5rem; border-radius: 6px; font-size: 0.72rem; font-weight: 600; background-color: #f1f5f9; color: #475569; }
.pd-mob-badge-blue { display: inline-flex; align-items: center; padding: 0.2rem 0.5rem; border-radius: 9999px; font-size: 0.72rem; font-weight: 600; background-color: #e0f2fe; color: #0369a1; }
.pd-mob-badge-active { display: inline-flex; align-items: center; padding: 0.2rem 0.5rem; border-radius: 9999px; font-size: 0.72rem; font-weight: 600; background-color: #ecfdf5; color: #047857; }
.pd-mob-badge-inactive { display: inline-flex; align-items: center; padding: 0.2rem 0.5rem; border-radius: 9999px; font-size: 0.72rem; font-weight: 600; background-color: #fef2f2; color: #b91c1c; }

/* Grid */
.pd-mob-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 0.85rem; }
.pd-mob-grid-span-2 { grid-column: span 2; }
.pd-mob-tracking-list { display: flex; flex-direction: column; gap: 0.5rem; border-top: 1px solid #f1f5f9; padding-top: 0.75rem; margin-top: 0.2rem; }
.pd-mob-tracking-row { display: flex; align-items: center; justify-content: space-between; }
.pd-mob-tracking-label { font-size: 0.82rem; color: #475569; }
.pd-mob-tracking-on { color: #16a34a; display: flex; align-items: center; gap: 0.2rem; font-size: 0.75rem; font-weight: 600; }
.pd-mob-tracking-off { color: #94a3b8; display: flex; align-items: center; gap: 0.2rem; font-size: 0.75rem; }

/* Image Gallery */
.pd-mob-img-wrap { display: flex; flex-direction: column; gap: 0.75rem; align-items: center; }
.pd-mob-img-box { width: 100%; height: 200px; background-color: #f8fafc; border-radius: 8px; overflow: hidden; display: flex; align-items: center; justify-content: center; border: 1px solid #e2e8f0; cursor: zoom-in; position: relative; }
.pd-mob-img-main { max-width: 100%; max-height: 100%; object-fit: contain; }
.pd-mob-zoom-badge { position: absolute; bottom: 8px; right: 8px; background-color: rgba(15, 23, 42, 0.75); color: #ffffff; padding: 4px 8px; border-radius: 6px; font-size: 0.75rem; font-weight: 600; display: flex; align-items: center; gap: 4px; backdrop-filter: blur(4px); pointer-events: none; }
.pd-mob-thumbs-row { display: flex; gap: 0.5rem; overflow-x: auto; width: 100%; padding: 0.2rem 0; justify-content: center; }
.pd-mob-thumb { width: 44px; height: 44px; border-radius: 6px; overflow: hidden; border: 1px solid #cbd5e1; cursor: pointer; flex-shrink: 0; display: flex; align-items: center; justify-content: center; background-color: #ffffff; transition: transform 0.15s cubic-bezier(0.25, 0.1, 0.25, 1); }
.pd-mob-thumb-active { border: 2px solid #6366f1; transform: scale(1.05); }
.pd-mob-thumb-img { max-width: 100%; max-height: 100%; object-fit: cover; }
.pd-mob-no-media { padding: 1.5rem; background-color: #f8fafc; border-radius: 8px; border: 1px dashed #cbd5e1; text-align: center; color: #64748b; font-size: 0.78rem; }

/* List Items */
.pd-mob-list-item { padding: 0.75rem; background-color: #f8fafc; border-radius: 8px; border: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center; }
.pd-mob-var-card { padding: 0.85rem; background-color: #f8fafc; border-radius: 8px; border: 1px solid #e2e8f0; display: flex; flex-direction: column; gap: 0.4rem; }
.pd-mob-var-sub-box { margin-top: 0.3rem; padding: 0.5rem; background-color: #eef2ff; border-radius: 6px; display: flex; flex-direction: column; gap: 0.25rem; font-size: 0.78rem; }
.pd-mob-var-sub-title { font-weight: 700; color: #4f46e5; }
.pd-mob-resource-chip { display: inline-flex; padding: 0.15rem 0.4rem; border-radius: 4px; background-color: #e0e7ff; color: #3730a3; font-size: 0.7rem; font-weight: 600; }
.pd-mob-not-found { font-size: 1.1rem; color: #ef4444; font-weight: 700; }
.pd-mob-btn-trash { background: none; border: none; color: #ef4444; cursor: pointer; padding: 0.3rem; }
.pd-mob-btn-link { padding: 0.3rem 0.6rem; font-size: 0.75rem; display: flex; align-items: center; gap: 0.2rem; background-color: #6366f1; border-color: #6366f1; }
.pd-mob-attr-text { font-size: 0.75rem; color: #4f46e5; font-weight: 500; }
.pd-mob-item-title { font-weight: 600; font-size: 0.88rem; color: #1e293b; }
.pd-mob-var-title { font-weight: 600; font-size: 0.88rem; color: #0f172a; }
.pd-mob-sale-text { font-weight: 700; color: #16a34a; }
.pd-mob-addon-title { font-weight: 600; font-size: 0.86rem; color: #1e293b; }
.pd-mob-addon-name { font-size: 0.85rem; font-weight: 600; color: #1e293b; }

/* Sticky Bottom Bar */
.pd-mob-bottom-bar { position: fixed; bottom: 0; left: 0; right: 0; background-color: #ffffff; border-top: 1px solid #e2e8f0; padding: 0.75rem 1rem; display: flex; gap: 0.75rem; z-index: 40; box-shadow: 0 -4px 6px -1px rgba(0,0,0,0.03); }
.pd-mob-bottom-btn { flex: 1; font-size: 0.85rem; padding: 0.5rem 0; }
.pd-mob-bottom-btn-primary { flex: 1; font-size: 0.85rem; padding: 0.5rem 0; background-color: #6366f1; border-color: #6366f1; }

/* Bottom Sheet Drawer */
.pd-mob-sheet { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background-color: #ffffff; z-index: 100; display: flex; flex-direction: column; font-family: Inter, system-ui, sans-serif; animation: pd-mob-sheet-up 0.25s cubic-bezier(0.22, 1, 0.36, 1) both; }
.pd-mob-sheet-header { display: flex; justify-content: space-between; align-items: center; padding: 0.85rem 1rem; border-bottom: 1px solid #e2e8f0; }
.pd-mob-sheet-title { margin: 0; font-size: 1rem; font-weight: 800; color: #0f172a; }
.pd-mob-sheet-close { background: none; border: none; cursor: pointer; color: #64748b; padding: 0.2rem; }
.pd-mob-sheet-body { padding: 0.85rem 1rem; flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 0.75rem; }
.pd-mob-sheet-search { display: flex; gap: 0.5rem; border: 1px solid #cbd5e1; border-radius: 8px; padding: 0.4rem 0.65rem; align-items: center; }
.pd-mob-sheet-search-input { border: none; outline: none; width: 100%; font-size: 0.85rem; }
.pd-mob-sheet-list { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 0.5rem; }
.pd-mob-sheet-item { display: flex; align-items: center; gap: 0.75rem; padding: 0.65rem; border: 1px solid #cbd5e1; border-radius: 8px; cursor: pointer; }
.pd-mob-sheet-footer { display: flex; gap: 0.75rem; padding: 0.85rem 1rem; border-top: 1px solid #e2e8f0; background-color: #f8fafc; }
`;

export function injectMobileStyles() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('product-detail-mob-styles')) return;
  const el = document.createElement('style');
  el.id = 'product-detail-mob-styles';
  el.textContent = MOBILE_STYLES;
  document.head.appendChild(el);
}

export const MobSk: React.FC<{ w?: string; h?: string; className?: string }> = ({ w = '100%', h = '1rem', className = '' }) => (
  <div className={`pd-mob-shimmer ${className}`} style={{ width: w, height: h }} />
);

export const ProductDetailMobileSkeleton: React.FC = () => (
  <div className="pd-mob-root">
    <div className="pd-mob-header">
      <div className="pd-mob-header-left">
        <MobSk w="28px" h="28px" />
        <MobSk w="140px" h="1.2rem" />
      </div>
      <MobSk w="65px" h="1.8rem" />
    </div>
    <div className="pd-mob-tabs" style={{ paddingTop: '0.6rem' }}>
      {[90, 80, 75, 95].map((w, i) => <MobSk key={i} w={`${w}px`} h="0.8rem" className="pd-mob-tab-btn" />)}
    </div>
    <div className="pd-mob-content">
      <MobSk w="100%" h="180px" />
      <div className="pd-mob-card">
        <MobSk w="50%" h="1rem" />
        <div className="pd-mob-col" style={{ gap: '0.75rem' }}>
          {[...Array(4)].map((_, i) => (
            <div key={i} className="pd-mob-tracking-row">
              <MobSk w="35%" h="0.75rem" />
              <MobSk w="45%" h="0.85rem" />
            </div>
          ))}
        </div>
      </div>
      <div className="pd-mob-card">
        <MobSk w="40%" h="1rem" />
        <div className="pd-mob-grid-2">
          <MobSk w="100%" h="2.5rem" />
          <MobSk w="100%" h="2.5rem" />
        </div>
      </div>
    </div>
  </div>
);
