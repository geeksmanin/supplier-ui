import React from 'react';
import type { AppTab } from '../../types/MobileTabTypes';

export const TabContentPreview: React.FC<{ tab: AppTab }> = ({ tab }) => {
  const p = tab.path.toLowerCase();
  const label = tab.label.toLowerCase();

  if (p === '/home' || p === '/' || label.includes('home') || label.includes('dashboard')) {
    return (
      <div style={{ flex: 1, backgroundColor: '#f8fafc', padding: '8px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '9px', color: '#1e293b', overflow: 'hidden' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#e0f2fe', padding: '4px 6px', borderRadius: '4px' }}>
          <span style={{ fontWeight: 800, color: '#0369a1' }}>👋 Geeksman OS</span>
          <span style={{ fontSize: '7.5px', color: '#0284c7', fontWeight: 700 }}>LIVE</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px' }}>
          <div style={{ backgroundColor: '#ffffff', padding: '4px 6px', borderRadius: '4px', border: '1px solid #e2e8f0' }}>
            <div style={{ color: '#64748b', fontSize: '7.5px' }}>Orders</div>
            <div style={{ fontWeight: 900, color: '#2563eb', fontSize: '11px' }}>12 Active</div>
          </div>
          <div style={{ backgroundColor: '#ffffff', padding: '4px 6px', borderRadius: '4px', border: '1px solid #e2e8f0' }}>
            <div style={{ color: '#64748b', fontSize: '7.5px' }}>Tickets</div>
            <div style={{ fontWeight: 900, color: '#dc2626', fontSize: '11px' }}>5 Open</div>
          </div>
          <div style={{ backgroundColor: '#ffffff', padding: '4px 6px', borderRadius: '4px', border: '1px solid #e2e8f0' }}>
            <div style={{ color: '#64748b', fontSize: '7.5px' }}>Revenue</div>
            <div style={{ fontWeight: 900, color: '#16a34a', fontSize: '10px' }}>₹4.2L</div>
          </div>
          <div style={{ backgroundColor: '#ffffff', padding: '4px 6px', borderRadius: '4px', border: '1px solid #e2e8f0' }}>
            <div style={{ color: '#64748b', fontSize: '7.5px' }}>Stock Items</div>
            <div style={{ fontWeight: 900, color: '#9333ea', fontSize: '10px' }}>890 SKUs</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '4px', marginTop: 'auto' }}>
          <span style={{ flex: 1, backgroundColor: '#eff6ff', color: '#1d4ed8', textAlign: 'center', padding: '2px', borderRadius: '3px', fontWeight: 700, fontSize: '7.5px' }}>📦 WMS</span>
          <span style={{ flex: 1, backgroundColor: '#fdf4ff', color: '#a21caf', textAlign: 'center', padding: '2px', borderRadius: '3px', fontWeight: 700, fontSize: '7.5px' }}>💼 Sales</span>
          <span style={{ flex: 1, backgroundColor: '#f0fdf4', color: '#15803d', textAlign: 'center', padding: '2px', borderRadius: '3px', fontWeight: 700, fontSize: '7.5px' }}>💬 Support</span>
        </div>
      </div>
    );
  }

  if (p.includes('/new') || label.includes('new ') || label.includes('create ')) {
    return (
      <div style={{ flex: 1, backgroundColor: '#f8fafc', padding: '8px', display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '8.5px', color: '#334155', overflow: 'hidden' }}>
        <div style={{ fontWeight: 800, color: '#1e293b', fontSize: '9.5px', borderBottom: '1px solid #e2e8f0', paddingBottom: '3px' }}>
          📝 {tab.label}
        </div>
        <div style={{ backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '3px 5px', color: '#64748b' }}>
          Subject: Issue with delivery...
        </div>
        <div style={{ display: 'flex', gap: '4px' }}>
          <div style={{ flex: 1, backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '3px 5px', color: '#334155' }}>Priority: High</div>
          <div style={{ flex: 1, backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '3px 5px', color: '#334155' }}>Dept: Support</div>
        </div>
        <div style={{ backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '3px 5px', height: '24px', color: '#94a3b8' }}>
          Detailed description...
        </div>
        <div style={{ marginTop: 'auto', backgroundColor: '#2563eb', color: '#ffffff', textAlign: 'center', padding: '3px', borderRadius: '4px', fontWeight: 800, fontSize: '8px' }}>
          Submit Record
        </div>
      </div>
    );
  }

  if (p.includes('ticket') || label.includes('ticket')) {
    return (
      <div style={{ flex: 1, backgroundColor: '#f8fafc', padding: '6px 8px', display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '8.5px', color: '#1e293b', overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '4px', padding: '2px 5px', gap: '4px' }}>
          <span style={{ fontSize: '8px' }}>🔍</span>
          <span style={{ color: '#94a3b8', fontSize: '8px' }}>Filter tickets...</span>
        </div>
        <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '4px', padding: '4px 6px', display: 'flex', flexDirection: 'column', gap: '1px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 800, color: '#0f172a' }}>TCK-1049</span>
            <span style={{ backgroundColor: '#fee2e2', color: '#b91c1c', fontSize: '7px', fontWeight: 800, padding: '1px 4px', borderRadius: '3px' }}>HIGH</span>
          </div>
          <span style={{ color: '#64748b', fontSize: '7.5px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Order Delivery Delay</span>
        </div>
        <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '4px', padding: '4px 6px', display: 'flex', flexDirection: 'column', gap: '1px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 800, color: '#0f172a' }}>TCK-1048</span>
            <span style={{ backgroundColor: '#fef3c7', color: '#b45309', fontSize: '7px', fontWeight: 800, padding: '1px 4px', borderRadius: '3px' }}>OPEN</span>
          </div>
          <span style={{ color: '#64748b', fontSize: '7.5px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>GST Invoice correction</span>
        </div>
        <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '4px', padding: '4px 6px', display: 'flex', flexDirection: 'column', gap: '1px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 800, color: '#0f172a' }}>TCK-1045</span>
            <span style={{ backgroundColor: '#dcfce7', color: '#15803d', fontSize: '7px', fontWeight: 800, padding: '1px 4px', borderRadius: '3px' }}>RESOLVED</span>
          </div>
          <span style={{ color: '#64748b', fontSize: '7.5px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Damaged goods refund</span>
        </div>
      </div>
    );
  }

  if (p.includes('organisation') || p.includes('customer') || p.includes('lead') || p.includes('enquir') || label.includes('customer') || label.includes('crm')) {
    return (
      <div style={{ flex: 1, backgroundColor: '#f8fafc', padding: '6px 8px', display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '8.5px', color: '#1e293b', overflow: 'hidden' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '3px' }}>
          <span style={{ fontWeight: 800, color: '#0f172a', fontSize: '9px' }}>🏢 CRM Directory</span>
          <span style={{ backgroundColor: '#dbeafe', color: '#1e40af', fontSize: '7px', fontWeight: 800, padding: '1px 4px', borderRadius: '3px' }}>128 Orgs</span>
        </div>
        <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '4px', padding: '4px 6px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 800, color: '#1e293b' }}>Acme Global Corp</span>
            <span style={{ color: '#16a34a', fontWeight: 800, fontSize: '7px' }}>● Active</span>
          </div>
          <div style={{ color: '#64748b', fontSize: '7.5px' }}>GST: 27AAAC... • Mumbai</div>
        </div>
        <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '4px', padding: '4px 6px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 800, color: '#1e293b' }}>Medix Health Care</span>
            <span style={{ color: '#2563eb', fontWeight: 800, fontSize: '7px' }}>● Verified</span>
          </div>
          <div style={{ color: '#64748b', fontSize: '7.5px' }}>POC: Dr. Verma • Pune</div>
        </div>
        <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '4px', padding: '4px 6px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 800, color: '#1e293b' }}>Apex Logistics</span>
            <span style={{ color: '#d97706', fontWeight: 800, fontSize: '7px' }}>● Lead</span>
          </div>
          <div style={{ color: '#64748b', fontSize: '7.5px' }}>Enquiry pending quote</div>
        </div>
      </div>
    );
  }

  if (p.includes('support') || p.includes('chat') || label.includes('chat') || label.includes('inbox')) {
    return (
      <div style={{ flex: 1, backgroundColor: '#efeae2', padding: '6px 8px', display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '8.5px', color: '#1e293b', overflow: 'hidden' }}>
        <div style={{ backgroundColor: '#17375e', color: '#ffffff', padding: '3px 6px', borderRadius: '4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontWeight: 800, fontSize: '8px' }}>💬 TeamSync Room</span>
          <span style={{ fontSize: '7px', color: '#38bdf8' }}>Online</span>
        </div>
        <div style={{ alignSelf: 'flex-start', backgroundColor: '#ffffff', borderRadius: '6px', padding: '3px 6px', maxWidth: '85%', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
          <span style={{ color: '#1e293b', fontSize: '7.5px' }}>Can you check PO #4029 dispatch?</span>
        </div>
        <div style={{ alignSelf: 'flex-end', backgroundColor: '#dcf8c6', borderRadius: '6px', padding: '3px 6px', maxWidth: '85%', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
          <span style={{ color: '#1a3d1a', fontSize: '7.5px' }}>Yes, GRN approved & stock inwarded! ✓✓</span>
        </div>
        <div style={{ alignSelf: 'flex-start', backgroundColor: '#ffffff', borderRadius: '6px', padding: '3px 6px', maxWidth: '85%', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
          <span style={{ color: '#1e293b', fontSize: '7.5px' }}>Thanks! Shared invoice copy 👍</span>
        </div>
        <div style={{ marginTop: 'auto', backgroundColor: '#ffffff', borderRadius: '4px', padding: '2px 5px', color: '#94a3b8', fontSize: '7.5px', border: '1px solid #cbd5e1' }}>
          Type a message...
        </div>
      </div>
    );
  }

  if (p.includes('inventory') || p.includes('gateentry') || p.includes('grn') || p.includes('batch') || label.includes('gate') || label.includes('grn') || label.includes('item') || label.includes('wms')) {
    return (
      <div style={{ flex: 1, backgroundColor: '#f8fafc', padding: '6px 8px', display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '8.5px', color: '#1e293b', overflow: 'hidden' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '3px' }}>
          <span style={{ fontWeight: 800, color: '#0f172a', fontSize: '9px' }}>📦 Warehouse Master</span>
          <span style={{ backgroundColor: '#fef3c7', color: '#b45309', fontSize: '7px', fontWeight: 800, padding: '1px 4px', borderRadius: '3px' }}>Hub #1</span>
        </div>
        <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '4px', padding: '4px 6px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 800, color: '#1e293b' }}>Paracetamol 500mg</span>
            <span style={{ color: '#16a34a', fontWeight: 800, fontSize: '7.5px' }}>1,200 pcs</span>
          </div>
          <div style={{ color: '#64748b', fontSize: '7.5px' }}>SKU-8021 • Batch B-992</div>
        </div>
        <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '4px', padding: '4px 6px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 800, color: '#1e293b' }}>Amoxicillin 250mg</span>
            <span style={{ color: '#2563eb', fontWeight: 800, fontSize: '7.5px' }}>480 pcs</span>
          </div>
          <div style={{ color: '#64748b', fontSize: '7.5px' }}>SKU-4412 • QC Passed</div>
        </div>
        <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '4px', padding: '4px 6px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 800, color: '#1e293b' }}>Saline 500ml IV</span>
            <span style={{ color: '#9333ea', fontWeight: 800, fontSize: '7.5px' }}>320 pcs</span>
          </div>
          <div style={{ color: '#64748b', fontSize: '7.5px' }}>SKU-9901 • Expiry 2028</div>
        </div>
      </div>
    );
  }

  if (p.includes('sales') || p.includes('invoice') || p.includes('quotation') || label.includes('sales') || label.includes('order') || label.includes('invoice')) {
    return (
      <div style={{ flex: 1, backgroundColor: '#f8fafc', padding: '6px 8px', display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '8.5px', color: '#1e293b', overflow: 'hidden' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '3px' }}>
          <span style={{ fontWeight: 800, color: '#0f172a', fontSize: '9px' }}>📑 Sales & Billing</span>
          <span style={{ backgroundColor: '#dcfce7', color: '#15803d', fontSize: '7px', fontWeight: 800, padding: '1px 4px', borderRadius: '3px' }}>Confirmed</span>
        </div>
        <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '4px', padding: '4px 6px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 800, color: '#1e293b' }}>SO-2026-0812</span>
            <span style={{ color: '#16a34a', fontWeight: 900, fontSize: '8px' }}>₹1,24,500</span>
          </div>
          <div style={{ color: '#64748b', fontSize: '7.5px' }}>Acme Corp • Dispatch Ready</div>
        </div>
        <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '4px', padding: '4px 6px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 800, color: '#1e293b' }}>SO-2026-0811</span>
            <span style={{ color: '#2563eb', fontWeight: 900, fontSize: '8px' }}>₹48,200</span>
          </div>
          <div style={{ color: '#64748b', fontSize: '7.5px' }}>Medix Health • Shipped</div>
        </div>
        <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '4px', padding: '4px 6px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 800, color: '#1e293b' }}>INV-2026-0441</span>
            <span style={{ color: '#9333ea', fontWeight: 900, fontSize: '8px' }}>₹96,000</span>
          </div>
          <div style={{ color: '#64748b', fontSize: '7.5px' }}>Payment Received (NEFT)</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ flex: 1, backgroundColor: '#f8fafc', padding: '8px', display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '8.5px', color: '#1e293b', overflow: 'hidden' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '3px' }}>
        <span style={{ fontWeight: 800, color: '#0f172a', fontSize: '9px' }}>{tab.label}</span>
        <span style={{ backgroundColor: '#e2e8f0', color: '#475569', fontSize: '7px', fontWeight: 700, padding: '1px 4px', borderRadius: '3px' }}>Active</span>
      </div>
      <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '4px', padding: '4px 6px' }}>
        <div style={{ fontWeight: 700, color: '#334155' }}>Record #101 • Summary</div>
        <div style={{ color: '#64748b', fontSize: '7.5px' }}>Synced with central database</div>
      </div>
      <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '4px', padding: '4px 6px' }}>
        <div style={{ fontWeight: 700, color: '#334155' }}>Record #102 • Details</div>
        <div style={{ color: '#64748b', fontSize: '7.5px' }}>Last updated just now</div>
      </div>
      <div style={{ marginTop: 'auto', color: '#94a3b8', fontSize: '7px', fontFamily: 'monospace' }}>
        {tab.path}
      </div>
    </div>
  );
};
