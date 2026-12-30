import React, { useState, useEffect } from 'react';
import {
  CachedMediaEntry,
  MediaCacheInspectionResult,
  formatBytes,
  getMediaCachePreviewUrl,
} from '../../utils/devStorageInspector';

interface DevMediaCacheExplorerProps {
  mediaCache: MediaCacheInspectionResult | null;
  filteredMedia: CachedMediaEntry[];
  mediaSearch: string;
  onChangeSearch: (q: string) => void;
  isLoading: boolean;
  onRefresh: () => void;
  onDeleteItem: (entry: CachedMediaEntry) => void;
  onClearAll: () => void;
  compact?: boolean;
}

function fileDisplayName(key: string): string {
  const clean = key.split('?')[0];
  const parts = clean.split('/').filter(Boolean);
  return parts[parts.length - 1] || key;
}

export const DevMediaCacheExplorer: React.FC<DevMediaCacheExplorerProps> = ({
  mediaCache,
  filteredMedia,
  mediaSearch,
  onChangeSearch,
  isLoading,
  onRefresh,
  onDeleteItem,
  onClearAll,
  compact = false,
}) => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [previewMap, setPreviewMap] = useState<Record<string, string>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [lightboxEntry, setLightboxEntry] = useState<CachedMediaEntry | null>(null);

  const visibleItems = filteredMedia.slice(0, compact ? 18 : 80);

  useEffect(() => {
    let cancelled = false;
    const createdUrls: string[] = [];

    const loadPreviews = async () => {
      const next: Record<string, string> = {};
      const imageItems = visibleItems.filter((item) => item.mimeType.startsWith('image/')).slice(0, compact ? 12 : 40);
      await Promise.all(
        imageItems.map(async (item) => {
          const url = await getMediaCachePreviewUrl(item);
          if (url) {
            if (cancelled) {
              if (url.startsWith('blob:')) URL.revokeObjectURL(url);
              return;
            }
            createdUrls.push(url);
            next[item.id] = url;
          }
        })
      );
      if (!cancelled) {
        setPreviewMap(next);
      }
    };

    void loadPreviews();

    return () => {
      cancelled = true;
      for (const u of createdUrls) {
        if (u.startsWith('blob:')) {
          try {
            URL.revokeObjectURL(u);
          } catch {}
        }
      }
    };
  }, [filteredMedia.length, mediaSearch, compact]);

  const handleCopy = (entry: CachedMediaEntry) => {
    try {
      void navigator.clipboard?.writeText(entry.key);
      setCopiedId(entry.id);
      setTimeout(() => setCopiedId(null), 1400);
    } catch {}
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {/* Header matching Samwad MediaCacheExplorerCard */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
          <span style={{ fontWeight: 700, fontSize: '12.5px', color: '#0F172A' }}>Cached Media</span>
          <span style={{ fontSize: '10px', fontWeight: 700, padding: '2px 6px', borderRadius: '999px', backgroundColor: '#E8FAF4', color: '#008069', textTransform: 'uppercase' }}>
            IDB + CACHE
          </span>
          <span style={{ fontSize: '11px', color: '#475569', fontWeight: 600 }} data-testid="dev-assistant-media-size">
            {mediaCache?.entries.length || 0} · {formatBytes(mediaCache?.totalBytes || 0)}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
          <div style={{ display: 'inline-flex', border: '1px solid #CBD5E1', borderRadius: '6px', overflow: 'hidden', backgroundColor: '#FFFFFF' }}>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              style={{
                padding: '3px 8px',
                border: 'none',
                fontSize: '11px',
                fontWeight: 600,
                cursor: 'pointer',
                backgroundColor: viewMode === 'grid' ? '#E8FAF4' : '#FFFFFF',
                color: viewMode === 'grid' ? '#008069' : '#64748B',
              }}
            >
              Grid
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              style={{
                padding: '3px 8px',
                border: 'none',
                borderLeft: '1px solid #CBD5E1',
                fontSize: '11px',
                fontWeight: 600,
                cursor: 'pointer',
                backgroundColor: viewMode === 'list' ? '#E8FAF4' : '#FFFFFF',
                color: viewMode === 'list' ? '#008069' : '#64748B',
              }}
            >
              List
            </button>
          </div>
          <button type="button" className="gdev-btn-sm" onClick={onRefresh} disabled={isLoading}>
            {isLoading ? '...' : 'Refresh'}
          </button>
          {(mediaCache?.entries.length || 0) > 0 && (
            <button type="button" className="gdev-btn-danger-sm" onClick={onClearAll}>
              Clear All
            </button>
          )}
        </div>
      </div>

      {!compact && (
        <input
          type="text"
          value={mediaSearch}
          onChange={(e) => onChangeSearch(e.target.value)}
          placeholder="Filter cached media by key, URL, or MIME type..."
          className="gdev-input"
        />
      )}

      {lightboxEntry && (
        <div className="gdev-section">
          <div className="gdev-section-head">
            <strong style={{ wordBreak: 'break-all', fontSize: '11px' }}>{lightboxEntry.key}</strong>
            <button type="button" className="gdev-btn-sm" onClick={() => setLightboxEntry(null)}>Close</button>
          </div>
          {previewMap[lightboxEntry.id] ? (
            <img
              src={previewMap[lightboxEntry.id]}
              alt={lightboxEntry.key}
              style={{ maxHeight: '220px', width: '100%', borderRadius: '8px', objectFit: 'contain', background: '#0F172A' }}
            />
          ) : (
            <div className="gdev-empty">Preview unavailable for {lightboxEntry.mimeType}</div>
          )}
        </div>
      )}

      {visibleItems.length === 0 ? (
        <div className="gdev-empty">No cached media files in this view.</div>
      ) : viewMode === 'grid' ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: compact ? 'repeat(auto-fill, minmax(84px, 1fr))' : 'repeat(auto-fill, minmax(120px, 1fr))',
            gap: '6px',
            maxHeight: compact ? '260px' : '420px',
            overflowY: 'auto',
          }}
        >
          {visibleItems.map((item) => {
            const thumbUrl = previewMap[item.id];
            const name = fileDisplayName(item.key);
            return (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  borderRadius: '8px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  overflow: 'hidden',
                }}
              >
                <div
                  onClick={() => setLightboxEntry(item)}
                  style={{
                    position: 'relative',
                    width: '100%',
                    aspectRatio: '1 / 1',
                    backgroundColor: '#F1F5F9',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  {thumbUrl ? (
                    <img src={thumbUrl} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <span style={{ fontSize: '10px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
                      {item.mimeType.split('/')[1]?.slice(0, 6) || 'FILE'}
                    </span>
                  )}
                  <div style={{ position: 'absolute', top: '4px', right: '4px', display: 'flex', gap: '3px' }} onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      title="Copy key"
                      onClick={() => handleCopy(item)}
                      style={{
                        padding: '2px 5px',
                        borderRadius: '4px',
                        border: '1px solid rgba(226,232,240,0.9)',
                        backgroundColor: 'rgba(255,255,255,0.92)',
                        fontSize: '10px',
                        cursor: 'pointer',
                        color: copiedId === item.id ? '#008069' : '#334155',
                      }}
                    >
                      {copiedId === item.id ? '✓' : 'Copy'}
                    </button>
                    <button
                      type="button"
                      title="Delete"
                      onClick={() => onDeleteItem(item)}
                      style={{
                        padding: '2px 5px',
                        borderRadius: '4px',
                        border: '1px solid rgba(254,202,202,0.95)',
                        backgroundColor: 'rgba(254,242,242,0.95)',
                        fontSize: '10px',
                        cursor: 'pointer',
                        color: '#DC2626',
                      }}
                    >
                      ✕
                    </button>
                  </div>
                </div>
                <div style={{ padding: '5px 6px' }}>
                  <div style={{ fontSize: '10.5px', fontWeight: 600, color: '#0F172A', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={item.key}>
                    {name}
                  </div>
                  <div style={{ fontSize: '9.5px', color: '#64748B' }}>
                    {formatBytes(item.size)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="gdev-list" style={{ maxHeight: compact ? '260px' : '420px', overflowY: 'auto' }}>
          {visibleItems.map((item) => (
            <div key={item.id} className="gdev-list-row">
              {previewMap[item.id] ? (
                <img
                  src={previewMap[item.id]}
                  alt={fileDisplayName(item.key)}
                  onClick={() => setLightboxEntry(item)}
                  style={{ width: '34px', height: '34px', borderRadius: '6px', objectFit: 'cover', flexShrink: 0, cursor: 'pointer', backgroundColor: '#F1F5F9' }}
                />
              ) : (
                <div style={{ width: '34px', height: '34px', borderRadius: '6px', backgroundColor: '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '9px', fontWeight: 700, color: '#64748B', flexShrink: 0 }}>
                  {item.mimeType.split('/')[1]?.slice(0, 4) || 'FILE'}
                </div>
              )}
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: '11.5px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.key}</div>
                <div style={{ fontSize: '10.5px', color: '#64748B' }}>
                  {item.cacheName} • {item.mimeType} • {formatBytes(item.size)}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                <button type="button" className="gdev-btn-sm" onClick={() => handleCopy(item)}>{copiedId === item.id ? '✓' : 'Copy'}</button>
                <button type="button" className="gdev-btn-danger-sm" onClick={() => onDeleteItem(item)}>Del</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
