import React from 'react';
import { Warehouse } from 'lucide-react';
import type { StockAreaItem } from './LiveStockBreakdownModal.types';

interface LiveStockBreakdownAreaCardProps {
  area: StockAreaItem;
  unit: string;
}

export const LiveStockBreakdownAreaCard: React.FC<LiveStockBreakdownAreaCardProps> = ({ area, unit }) => (
  <div
    style={{
      display: 'flex',
      flexDirection: 'column',
      padding: '10px 14px',
      backgroundColor: area.bg,
      borderRadius: 10,
      border: `1px solid ${area.border}`,
    }}
  >
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flex: 1 }}>
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            backgroundColor: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
          }}
        >
          {area.icon}
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#1E293B' }}>{area.title}</div>
          <div style={{ fontSize: 11, color: '#64748B' }}>{area.description}</div>
        </div>
      </div>

      <div style={{ textAlign: 'right', flexShrink: 0, paddingLeft: 12 }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: area.color }}>
          {area.quantity.toLocaleString('en-IN', { maximumFractionDigits: 3 })}
        </div>
        <div style={{ fontSize: 10, color: '#64748B', textTransform: 'uppercase' }}>{unit}</div>
      </div>
    </div>

    {area.batches && area.batches.length > 0 && (
      <div
        style={{
          marginTop: 8,
          paddingTop: 8,
          borderTop: `1px dashed ${area.border}`,
          display: 'flex',
          flexWrap: 'wrap',
          gap: 6,
        }}
      >
        {area.batches.map((b, bIdx) => (
          <span
            key={`${b.batch_code}-${bIdx}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              fontSize: 11,
              padding: '2px 8px',
              borderRadius: 6,
              backgroundColor: '#FFFFFF',
              color: area.color,
              border: `1px solid ${area.border}`,
              fontWeight: 600,
              boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
            }}
          >
            <span>🏷️ {b.batch_code || 'DEFAULT'}</span>
            <span style={{ fontWeight: 800 }}>• {b.quantity.toLocaleString('en-IN', { maximumFractionDigits: 3 })} {unit}</span>
          </span>
        ))}
      </div>
    )}

    {area.childLocations && area.childLocations.length > 0 && (
      <div
        style={{
          marginTop: 8,
          paddingTop: 8,
          borderTop: `1px dashed ${area.border}`,
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
        }}
      >
        <div style={{ fontSize: 11, fontWeight: 700, color: '#475569', display: 'flex', alignItems: 'center', gap: 4 }}>
          <Warehouse size={12} color="#64748b" />
          <span>Location Breakdown ({area.childLocations.length} locations)</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {area.childLocations.map((cloc) => (
            <div
              key={cloc.location_id}
              style={{
                padding: '4px 8px',
                borderRadius: 6,
                backgroundColor: 'rgba(255, 255, 255, 0.7)',
                border: `1px solid ${area.border}`,
                fontSize: 11,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 600, color: '#334155' }}>📍 {cloc.location_name || cloc.location_id}</span>
                <span style={{ fontWeight: 700, color: area.color }}>
                  {cloc.balance.toLocaleString('en-IN', { maximumFractionDigits: 3 })} {unit}
                </span>
              </div>
              {cloc.batches && cloc.batches.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 3 }}>
                  {cloc.batches.map((cb, cbIdx) => (
                    <span
                      key={`${cb.batch_code}-${cbIdx}`}
                      style={{
                        fontSize: 10,
                        padding: '1px 5px',
                        borderRadius: 4,
                        backgroundColor: '#FFFFFF',
                        color: '#475569',
                        border: '1px solid #e2e8f0',
                        fontWeight: 500,
                      }}
                    >
                      🏷️ {cb.batch_code || 'DEFAULT'}: {cb.quantity.toLocaleString('en-IN', { maximumFractionDigits: 3 })}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    )}
  </div>
);
