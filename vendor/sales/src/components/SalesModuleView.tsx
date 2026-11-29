import React, { useState } from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { EnquiryList } from './EnquiryList';
import { QuotationList } from './QuotationList';
import { SalesOrderList } from './SalesOrderList';
import { SalesChallanList } from './SalesChallanList';
import { SalesInvoiceList } from './SalesInvoiceList';
import { SalesSettings } from './SalesSettings';
import { Sliders } from 'lucide-react';

type SalesTab = 'orders' | 'quotations' | 'challans' | 'invoices' | 'settings';

export const SalesModuleView: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const [activeTab, setActiveTab] = useState<SalesTab>('orders');
  const [isCollapsed, setIsCollapsed] = useState(false);

  const navigationItems = [
    {
      id: 'quotations' as SalesTab,
      label: 'Quotations',
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
        </svg>
      )
    },
    {
      id: 'orders' as SalesTab,
      label: 'Sales Orders',
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="9" cy="21" r="1" />
          <circle cx="20" cy="21" r="1" />
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
        </svg>
      )
    },
    {
      id: 'challans' as SalesTab,
      label: 'Sales Challans',
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="1" y="3" width="15" height="13" />
          <polygon points="16 8 20 8 23 11 23 16 16 16 8" />
          <circle cx="5.5" cy="18.5" r="2.5" />
          <circle cx="18.5" cy="18.5" r="2.5" />
        </svg>
      )
    },
    {
      id: 'invoices' as SalesTab,
      label: 'Sales Invoices',
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="4" width="20" height="16" rx="2" ry="2" />
          <line x1="12" y1="18" x2="12" y2="12" />
          <line x1="8" y1="15" x2="16" y2="15" />
        </svg>
      )
    },
    {
      id: 'settings' as SalesTab,
      label: 'Settings',
      icon: <Sliders size={18} />
    }
  ];

  const renderActiveComponent = () => {
    switch (activeTab) {
      case 'quotations':
        return <QuotationList />;
      case 'challans':
        return <SalesChallanList />;
      case 'invoices':
        return <SalesInvoiceList />;
      case 'settings':
        return <SalesSettings />;
      case 'orders':
      default:
        return <SalesOrderList />;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: isDesktop ? 'row' : 'column', minHeight: '100vh', backgroundColor: '#f8fafc', fontFamily: 'Inter, system-ui, sans-serif' }}>
      
      {/* Desktop Extended Left Sidebar */}
      {isDesktop && (
        <div style={{
          width: isCollapsed ? '76px' : '260px',
          backgroundColor: '#ffffff',
          borderRight: '1px solid #e2e8f0',
          display: 'flex',
          flexDirection: 'column',
          padding: '1.5rem 1rem',
          transition: 'width 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
          zIndex: 10
        }}>
          {/* Sidebar Header with Toggle Collapse */}
          <div style={{
            display: 'flex',
            justifyContent: isCollapsed ? 'center' : 'space-between',
            alignItems: 'center',
            marginBottom: '2rem',
            paddingLeft: isCollapsed ? '0' : '0.5rem'
          }}>
            {!isCollapsed && (
              <h1 style={{
                fontSize: '1.5rem',
                fontWeight: 700,
                color: '#0f172a',
                margin: 0,
                letterSpacing: '-0.02em'
              }}>
                Sales
              </h1>
            )}
            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                backgroundColor: '#f1f5f9',
                border: 'none',
                cursor: 'pointer',
                color: '#64748b',
                transition: 'all 0.15s'
              }}
            >
              {isCollapsed ? '❯' : '❮'}
            </button>
          </div>

          {/* Navigation Options */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
            {navigationItems.map((item) => {
              const selected = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: isCollapsed ? 'center' : 'flex-start',
                    gap: isCollapsed ? '0' : '0.75rem',
                    padding: '0.625rem 0.875rem',
                    borderRadius: '8px',
                    border: 'none',
                    background: selected ? '#2563eb' : 'transparent',
                    color: selected ? '#ffffff' : '#334155',
                    fontSize: '0.875rem',
                    fontWeight: selected ? 600 : 500,
                    textAlign: 'left',
                    cursor: 'pointer',
                    width: '100%',
                    transition: 'all 0.15s ease-in-out'
                  }}
                  onMouseEnter={(e) => {
                    if (!selected) {
                      e.currentTarget.style.backgroundColor = '#f1f5f9';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!selected) {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }
                  }}
                >
                  <span style={{
                    display: 'flex',
                    alignItems: 'center',
                    color: selected ? '#ffffff' : '#64748b'
                  }}>
                    {item.icon}
                  </span>
                  {!isCollapsed && <span>{item.label}</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Content Pane */}
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
        {/* Mobile Sub-Header Selector */}
        {!isDesktop && (
          <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', padding: '0.75rem 1rem', backgroundColor: '#ffffff', borderBottom: '1px solid #e2e8f0', WebkitOverflowScrolling: 'touch' }}>
            {navigationItems.map((item) => {
              const selected = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    padding: '0.5rem 0.875rem',
                    borderRadius: '999px',
                    border: 'none',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    whiteSpace: 'nowrap',
                    cursor: 'pointer',
                    background: selected ? '#2563eb' : '#f1f5f9',
                    color: selected ? '#ffffff' : '#475569',
                    transition: 'all 0.2s ease-in-out'
                  }}
                >
                  {item.icon}
                  {item.label}
                </button>
              );
            })}
          </div>
        )}

        <div style={{ flex: 1 }}>
          {renderActiveComponent()}
        </div>
      </div>

    </div>
  );
};
