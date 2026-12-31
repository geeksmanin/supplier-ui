import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { DBQueryResult } from '../hooks/useDatabaseExplorer';

function formatCellValue(val: unknown): string {
  if (val === null || val === undefined) return 'NULL';
  if (typeof val === 'object') return JSON.stringify(val);
  return String(val);
}

interface DatabaseQueryResultTableProps {
  queryResult: DBQueryResult;
}

export const DatabaseQueryResultTable: React.FC<DatabaseQueryResultTableProps> = ({ queryResult }) => {
  const [copiedLabel, setCopiedLabel] = useState<string | null>(null);

  const copyText = (text: string, label: string) => {
    if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) return;
    navigator.clipboard.writeText(text).then(() => {
      setCopiedLabel(label);
      setTimeout(() => setCopiedLabel((prev) => (prev === label ? null : prev)), 1500);
    }).catch(() => {});
  };

  const handleCopyJson = () => {
    copyText(JSON.stringify(queryResult.rows, null, 2), 'json');
  };

  const handleCopyCsv = () => {
    if (queryResult.columns.length === 0) return;
    const esc = (v: unknown) => {
      const s = v === null || v === undefined ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const header = queryResult.columns.map(esc).join(',');
    const body = queryResult.rows.map((r) => queryResult.columns.map((c) => esc(r[c])).join(',')).join('\n');
    copyText(`${header}\n${body}`, 'csv');
  };

  return (
    <div
      data-testid="db-explorer-query-result"
      style={{
        marginTop: 8,
        borderRadius: 8,
        border: '1px solid #CBD5E1',
        backgroundColor: '#FFFFFF',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          padding: '6px 10px',
          backgroundColor: '#F1F5F9',
          borderBottom: '1px solid #E2E8F0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 8,
          fontSize: '0.72rem',
          fontWeight: 600,
          color: '#334155',
        }}
      >
        <span>
          {queryResult.scope}
          {queryResult.tableName ? ` • ${queryResult.tableName}` : ''} ({queryResult.rows.length} rows)
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {queryResult.rows.length > 0 && (
            <>
              <button
                type="button"
                onClick={handleCopyJson}
                data-testid="db-explorer-copy-json"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 3,
                  padding: '2px 7px',
                  fontSize: '0.68rem',
                  fontWeight: 600,
                  borderRadius: 5,
                  border: '1px solid #CBD5E1',
                  backgroundColor: '#FFFFFF',
                  color: '#0F172A',
                  cursor: 'pointer',
                }}
              >
                {copiedLabel === 'json' ? <Check size={11} color="#008069" /> : <Copy size={11} />}
                <span>{copiedLabel === 'json' ? 'Copied JSON' : 'Copy JSON'}</span>
              </button>
              <button
                type="button"
                onClick={handleCopyCsv}
                data-testid="db-explorer-copy-csv"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 3,
                  padding: '2px 7px',
                  fontSize: '0.68rem',
                  fontWeight: 600,
                  borderRadius: 5,
                  border: '1px solid #CBD5E1',
                  backgroundColor: '#FFFFFF',
                  color: '#0F172A',
                  cursor: 'pointer',
                }}
              >
                {copiedLabel === 'csv' ? <Check size={11} color="#008069" /> : <Copy size={11} />}
                <span>{copiedLabel === 'csv' ? 'Copied CSV' : 'Copy CSV'}</span>
              </button>
            </>
          )}
          <span style={{ color: '#64748B' }}>{queryResult.durationMs} ms</span>
        </div>
      </div>

      {queryResult.error ? (
        <div style={{ padding: 10, fontSize: '0.74rem', color: '#DC2626', fontFamily: 'monospace' }}>
          {queryResult.error}
        </div>
      ) : queryResult.rows.length === 0 ? (
        <div style={{ padding: 10, fontSize: '0.74rem', color: '#64748B' }}>No rows returned.</div>
      ) : (
        <div style={{ maxHeight: 280, overflow: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.72rem', fontFamily: 'monospace' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', position: 'sticky', top: 0 }}>
                {queryResult.columns.map((col) => (
                  <th
                    key={col}
                    style={{
                      textAlign: 'left',
                      padding: '5px 8px',
                      borderBottom: '1px solid #E2E8F0',
                      color: '#0F172A',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {queryResult.rows.map((row, rIdx) => (
                <tr
                  key={String(row.id ?? row.key ?? row.client_msg_id ?? rIdx)}
                  style={{ backgroundColor: rIdx % 2 === 0 ? '#FFFFFF' : '#F8FAFC' }}
                >
                  {queryResult.columns.map((col) => {
                    const text = formatCellValue(row[col]);
                    const cellKey = `${rIdx}:${col}`;
                    return (
                      <td
                        key={col}
                        title={`${text}\n(Click to copy)`}
                        onClick={() => copyText(text, cellKey)}
                        style={{
                          padding: '4px 8px',
                          borderBottom: '1px solid #F1F5F9',
                          color: copiedLabel === cellKey ? '#008069' : row[col] === null ? '#94A3B8' : '#334155',
                          maxWidth: 240,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          userSelect: 'text',
                          cursor: 'copy',
                        }}
                      >
                        {copiedLabel === cellKey ? '✓ Copied' : text}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
