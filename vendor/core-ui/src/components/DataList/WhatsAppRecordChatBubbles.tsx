import React from 'react';
import { CheckCheck } from 'lucide-react';
import type { DataListDetailConfig } from './DataListMobile.types';

export const WhatsAppRecordChatBubbles: React.FC<{
  detail: DataListDetailConfig;
  contextLabel: string;
  children?: React.ReactNode;
}> = ({ detail, contextLabel, children }) => (
  <div
    style={{
      flex: 1,
      overflowY: 'auto',
      WebkitOverflowScrolling: 'touch',
      padding: '12px 10px 20px 10px',
      display: 'flex',
      flexDirection: 'column',
      gap: '10px',
    }}
  >
    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2px' }}>
      <span
        style={{
          backgroundColor: 'rgba(255, 255, 255, 0.9)',
          color: '#54656F',
          fontSize: '11px',
          fontWeight: 600,
          letterSpacing: '0.04em',
          padding: '4px 12px',
          borderRadius: '8px',
          boxShadow: '0 1px 1px rgba(0,0,0,0.06)',
          textTransform: 'uppercase',
        }}
      >
        {contextLabel}
      </span>
    </div>

    {detail.sections.map((sec, sIdx) => (
      <div
        key={sIdx}
        style={{
          alignSelf: 'flex-start',
          width: '100%',
          maxWidth: '94%',
          backgroundColor: '#FFFFFF',
          borderRadius: '0 12px 12px 12px',
          padding: '10px 13px',
          boxShadow: '0 1px 1.5px rgba(11, 20, 26, 0.1)',
          boxSizing: 'border-box',
        }}
      >
        {sec.title && (
          <div
            style={{
              fontSize: '12px',
              fontWeight: 700,
              color: '#008069',
              marginBottom: '8px',
              paddingBottom: '4px',
              borderBottom: '1px solid #F0F2F5',
            }}
          >
            {sec.title}
          </div>
        )}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 10px' }}>
          {sec.properties.map((prop, pIdx) => (
            <div
              key={pIdx}
              style={{
                gridColumn: prop.fullWidth ? 'span 2' : 'span 1',
                display: 'flex',
                flexDirection: 'column',
                gap: '1px',
              }}
            >
              <span style={{ fontSize: '11px', color: '#667781', fontWeight: 500 }}>
                {prop.label}
              </span>
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#111B21', wordBreak: 'break-word' }}>
                {prop.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    ))}

    {detail.lineItems && detail.lineItems.items.length > 0 && (
      <div
        style={{
          alignSelf: 'flex-start',
          width: '100%',
          maxWidth: '96%',
          backgroundColor: '#FFFFFF',
          borderRadius: '0 12px 12px 12px',
          padding: '10px 13px',
          boxShadow: '0 1px 1.5px rgba(11, 20, 26, 0.1)',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            fontSize: '12px',
            fontWeight: 700,
            color: '#008069',
            marginBottom: '8px',
            paddingBottom: '4px',
            borderBottom: '1px solid #F0F2F5',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span>{detail.lineItems.title || 'Line Items'}</span>
          <span
            style={{
              fontSize: '11px',
              backgroundColor: '#E7FCE3',
              color: '#008069',
              padding: '1px 7px',
              borderRadius: '10px',
            }}
          >
            {detail.lineItems.items.length}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {detail.lineItems.items.map((item, lIdx) => (
            <div
              key={lIdx}
              style={{
                paddingBottom: lIdx < detail.lineItems!.items.length - 1 ? '8px' : 0,
                borderBottom: lIdx < detail.lineItems!.items.length - 1 ? '1px solid #F0F2F5' : 'none',
                display: 'flex',
                flexDirection: 'column',
                gap: '3px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                <span style={{ fontSize: '13px', fontWeight: 600, color: '#111B21' }}>{item.title}</span>
                {item.amount !== undefined && (
                  <span style={{ fontSize: '13px', fontWeight: 700, color: '#111B21', whiteSpace: 'nowrap' }}>
                    {item.amount}
                  </span>
                )}
              </div>
              {item.subtitle && <span style={{ fontSize: '11.5px', color: '#667781' }}>{item.subtitle}</span>}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', fontSize: '11.5px', color: '#54656F' }}>
                {item.quantity !== undefined && <span>Qty: {item.quantity}</span>}
                {item.rate !== undefined && <span>Rate: {item.rate}</span>}
                {item.tax !== undefined && <span>Tax: {item.tax}</span>}
              </div>
            </div>
          ))}
        </div>
      </div>
    )}

    {detail.summary && detail.summary.rows.length > 0 && (
      <div
        style={{
          alignSelf: 'flex-end',
          minWidth: '72%',
          maxWidth: '94%',
          backgroundColor: '#D9FDD3',
          borderRadius: '12px 0 12px 12px',
          padding: '10px 13px',
          boxShadow: '0 1px 1.5px rgba(11, 20, 26, 0.1)',
          boxSizing: 'border-box',
        }}
      >
        {detail.summary.title && (
          <div
            style={{
              fontSize: '12px',
              fontWeight: 700,
              color: '#008069',
              marginBottom: '6px',
              paddingBottom: '4px',
              borderBottom: '1px solid rgba(0, 128, 105, 0.12)',
            }}
          >
            {detail.summary.title}
          </div>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {detail.summary.rows.map((row, rIdx) => (
            <div
              key={rIdx}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '12px',
                fontSize: row.isBold ? '14px' : '12.5px',
                fontWeight: row.isBold ? 700 : 500,
                color: row.color || '#111B21',
              }}
            >
              <span>{row.label}</span>
              <span>{row.value}</span>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
          <CheckCheck size={14} color="#53BDEB" />
        </div>
      </div>
    )}

    {children}
  </div>
);
