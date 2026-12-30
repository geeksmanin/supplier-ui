export const DEV_ASSISTANT_STYLES = `
  [data-testid="dev-assistant-modal"],
  [data-testid="dev-assistant-floating-bubble"] {
    font-family: 'Inter', 'Noto Sans Devanagari', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }
  [data-testid="dev-assistant-modal"] button,
  [data-testid="dev-assistant-modal"] input,
  [data-testid="dev-assistant-modal"] textarea {
    font-family: inherit;
  }
  [data-testid="dev-assistant-modal"] code,
  [data-testid="dev-assistant-modal"] pre,
  .gdev-sql-input,
  .gdev-kbd {
    font-family: 'JetBrains Mono', 'SFMono-Regular', Menlo, Monaco, Consolas, monospace !important;
  }
  @keyframes gdev-chat-pop {
    0% { opacity: 0; transform: scale(0.92) translateY(14px); }
    100% { opacity: 1; transform: scale(1) translateY(0); }
  }
  @keyframes gdev-bubble-pulse {
    0%, 100% { box-shadow: 0 10px 28px rgba(15,23,42,0.42), 0 0 0 0 rgba(245,158,11,0.45); }
    50% { box-shadow: 0 14px 32px rgba(15,23,42,0.52), 0 0 0 8px rgba(245,158,11,0); }
  }
  .gdev-chat-pop { animation: gdev-chat-pop 0.22s cubic-bezier(0.16, 1, 0.3, 1); }
  .gdev-fab-bubble { position: relative; width: 74px; height: 74px; border-radius: 999px; background: transparent; border: none; display: flex; align-items: center; justify-content: center; cursor: grab; touch-action: none; animation: gdev-bubble-pulse 2.6s ease-in-out infinite; user-select: none; transition: transform 0.24s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.24s ease; transform-origin: center center; }
  .gdev-fab-bubble:hover { transform: scale(1.18); box-shadow: 0 18px 38px rgba(15,23,42,0.58); }
  .gdev-fab-bubble:active { cursor: grabbing; }
  .gdev-fab-badge { position: absolute; top: -4px; right: -4px; min-width: 20px; height: 20px; padding: 0 5px; border-radius: 999px; background: #EF4444; color: #FFFFFF; font-size: 11px; font-weight: 700; display: flex; align-items: center; justify-content: center; border: 2px solid #FFFFFF; }
  .gdev-header { padding: 11px 14px; background: linear-gradient(135deg, #0F172A 0%, #1E293B 55%, #3B1E28 100%); color: #FFFFFF; display: flex; align-items: center; justify-content: space-between; gap: 10px; user-select: none; touch-action: none; }
  .gdev-header-btn { background: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.2); color: #FFFFFF; border-radius: 7px; width: 28px; height: 28px; font-size: 13px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; }
  .gdev-header-btn:hover { background: rgba(255,255,255,0.22); }
  .gdev-tabs { display: flex; gap: 4px; background: #F1F5F9; padding: 5px; border-bottom: 1px solid #E2E8F0; overflow-x: auto; }
  .gdev-tab { flex: 1; min-width: max-content; padding: 6px 10px; border: none; border-radius: 7px; font-size: 11px; font-weight: 600; cursor: pointer; background: transparent; color: #64748B; white-space: nowrap; }
  .gdev-tab.active { background: #FFFFFF; color: #0F172A; box-shadow: 0 1px 3px rgba(0,0,0,0.08); }
  .gdev-body { padding: 12px 14px; overflow-y: auto; flex: 1; background: #F8FAFC; }
  .gdev-chat-stream { flex: 1; overflow-y: auto; padding: 12px 14px; display: flex; flex-direction: column; gap: 10px; background: #F8FAFC; }
  .gdev-msg-row { display: flex; gap: 8px; align-items: flex-end; }
  .gdev-msg-row.user { flex-direction: row-reverse; }
  .gdev-msg-bubble { max-width: 90%; padding: 9px 12px; border-radius: 12px; font-size: 12px; line-height: 1.45; box-shadow: 0 1px 2px rgba(0,0,0,0.05); }
  .gdev-msg-bubble.assistant { background: #FFFFFF; color: #0F172A; border: 1px solid #E2E8F0; border-bottom-left-radius: 4px; }
  .gdev-msg-bubble.user { background: #008069; color: #FFFFFF; border-bottom-right-radius: 4px; }
  .gdev-msg-time { font-size: 10px; opacity: 0.65; margin-top: 4px; text-align: right; }
  .gdev-chips { display: flex; flex-wrap: wrap; gap: 5px; padding: 8px 12px; background: #FFFFFF; border-top: 1px solid #E2E8F0; }
  .gdev-chip { padding: 4px 9px; border-radius: 999px; border: 1px solid #CBD5E1; background: #F8FAFC; color: #0F172A; font-size: 11px; font-weight: 600; cursor: pointer; }
  .gdev-chip:hover { background: #E2E8F0; }
  .gdev-composer { display: flex; gap: 8px; padding: 10px 12px; background: #FFFFFF; border-top: 1px solid #E2E8F0; align-items: center; }
  .gdev-composer-input { flex: 1; padding: 8px 11px; border-radius: 10px; border: 1px solid #CBD5E1; font-size: 12px; outline: none; }
  .gdev-composer-input:focus { border-color: #008069; }
  .gdev-stack { display: flex; flex-direction: column; gap: 10px; }
  .gdev-kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(135px, 1fr)); gap: 8px; }
  .gdev-kpi-card { background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 10px; padding: 8px 10px; }
  .gdev-kpi-label { font-size: 10px; color: #64748B; font-weight: 600; }
  .gdev-kpi-value { font-size: 16px; font-weight: 700; color: #0F172A; margin-top: 2px; }
  .gdev-kpi-sub { font-size: 10px; color: #94A3B8; margin-top: 2px; }
  .gdev-section { background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 10px; padding: 10px 12px; }
  .gdev-section-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; font-size: 12px; color: #0F172A; }
  .gdev-kv-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(175px, 1fr)); gap: 5px 12px; font-size: 11px; color: #334155; }
  .gdev-kv-grid span { color: #64748B; }
  .gdev-list { display: flex; flex-direction: column; gap: 6px; }
  .gdev-list-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 7px 9px; border: 1px solid #E2E8F0; border-radius: 8px; background: #FFFFFF; }
  .gdev-list-row.selected { border-color: #008069; background: #F0FDF4; }
  .gdev-crash-card { padding: 8px 10px; border: 1px solid #E2E8F0; border-radius: 8px; background: #FFFFFF; }
  .gdev-badge { padding: 2px 6px; border-radius: 999px; font-size: 10px; font-weight: 700; text-transform: uppercase; }
  .gdev-badge-crash { background: #FEE2E2; color: #991B1B; }
  .gdev-badge-error { background: #FFEDD5; color: #9A3412; }
  .gdev-badge-rejection { background: #FEF3C7; color: #92400E; }
  .gdev-badge-console_error { background: #E2E8F0; color: #334155; }
  .gdev-pill-wrap { display: flex; flex-wrap: wrap; gap: 5px; }
  .gdev-pill { padding: 3px 9px; border-radius: 999px; border: 1px solid #CBD5E1; background: #F8FAFC; font-size: 11px; font-weight: 600; color: #334155; cursor: pointer; }
  .gdev-pill.active { background: #0F172A; color: #FFFFFF; border-color: #0F172A; }
  .gdev-sql-input { width: 100%; font-family: monospace; font-size: 11px; padding: 7px 9px; border-radius: 8px; border: 1px solid #CBD5E1; resize: vertical; }
  .gdev-input { width: 100%; font-size: 12px; padding: 7px 9px; border-radius: 8px; border: 1px solid #CBD5E1; }
  .gdev-table-wrap { margin-top: 8px; overflow-x: auto; max-height: 200px; border: 1px solid #E2E8F0; border-radius: 8px; }
  .gdev-table { width: 100%; border-collapse: collapse; font-size: 11px; }
  .gdev-table th, .gdev-table td { padding: 5px 7px; border-bottom: 1px solid #E2E8F0; text-align: left; white-space: nowrap; max-width: 200px; overflow: hidden; text-overflow: ellipsis; }
  .gdev-table th { background: #F1F5F9; font-weight: 700; position: sticky; top: 0; }
  .gdev-pre { margin: 6px 0 0; padding: 7px; border-radius: 6px; background: #0F172A; color: #E2E8F0; font-size: 10px; overflow-x: auto; max-height: 150px; }
  .gdev-empty { padding: 12px; text-align: center; font-size: 11px; color: #64748B; background: #FFFFFF; border: 1px dashed #CBD5E1; border-radius: 8px; }
  .gdev-alert-warn { padding: 7px 9px; border-radius: 8px; background: #FFFBEB; border: 1px solid #FDE68A; color: #92400E; font-size: 11px; margin-bottom: 6px; }
  .gdev-alert-err { padding: 7px 9px; border-radius: 8px; background: #FEF2F2; border: 1px solid #FECACA; color: #991B1B; font-size: 11px; margin-top: 6px; }
  .gdev-btn-sm { padding: 4px 9px; border-radius: 6px; border: 1px solid #CBD5E1; background: #FFFFFF; color: #0F172A; font-size: 11px; font-weight: 600; cursor: pointer; }
  .gdev-btn-danger-sm { padding: 4px 9px; border-radius: 6px; border: 1px solid #FECACA; background: #FEF2F2; color: #DC2626; font-size: 11px; font-weight: 600; cursor: pointer; }
  .gdev-btn-primary { padding: 7px 14px; border-radius: 8px; border: none; background: #008069; color: #FFFFFF; font-size: 12px; font-weight: 600; cursor: pointer; }
  .gdev-kbd { padding: 2px 5px; border-radius: 4px; background: rgba(255,255,255,0.14); border: 1px solid rgba(255,255,255,0.22); font-family: monospace; font-size: 10px; color: #E2E8F0; }
`;
