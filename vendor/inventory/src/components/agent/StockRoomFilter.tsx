import React, { useState, useRef, useEffect } from 'react';
import { Filter, Check, ChevronDown } from 'lucide-react';
import type { AgentLocation } from '../../hooks/useInventoryAgent';

interface StockRoomFilterProps {
  locations: AgentLocation[];
  selectedLocation: string;
  onSelectLocation: (locCode: string) => void;
  compact?: boolean;
}

export const StockRoomFilter: React.FC<StockRoomFilterProps> = ({
  locations,
  selectedLocation,
  onSelectLocation,
  compact = false,
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const activeLoc = locations.find(
    (l) => l.code === selectedLocation || l.id === selectedLocation
  );
  const displayLabel = activeLoc ? activeLoc.name : 'All Rooms';

  return (
    <div ref={containerRef} style={{ position: 'relative', flexShrink: 0 }}>
      <button
        type="button"
        data-testid="stock-room-filter"
        onClick={() => setOpen((prev) => !prev)}
        title={`Filter by Room: ${displayLabel}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 5,
          height: 34,
          padding: compact ? '0 8px' : '0 10px',
          borderRadius: 8,
          border: selectedLocation ? '1px solid #008069' : '1px solid #E2E8F0',
          backgroundColor: selectedLocation ? '#E7F8F3' : '#FFFFFF',
          color: selectedLocation ? '#008069' : '#54656f',
          fontSize: 12.5,
          fontWeight: 500,
          cursor: 'pointer',
          maxWidth: compact ? 115 : 160,
          whiteSpace: 'nowrap',
        }}
      >
        <Filter size={13} style={{ flexShrink: 0 }} />
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{displayLabel}</span>
        <ChevronDown size={13} style={{ flexShrink: 0, opacity: 0.7 }} />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Filter by room"
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            right: 0,
            minWidth: 200,
            maxHeight: 260,
            overflowY: 'auto',
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: 10,
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
            zIndex: 1000,
            padding: 4,
          }}
        >
          <button
            type="button"
            role="option"
            aria-selected={!selectedLocation}
            data-testid="stock-room-option-all"
            onClick={() => {
              onSelectLocation('');
              setOpen(false);
            }}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '8px 10px',
              border: 'none',
              borderRadius: 6,
              backgroundColor: !selectedLocation ? '#F0FDF4' : 'transparent',
              color: !selectedLocation ? '#008069' : '#111b21',
              fontSize: 13,
              fontWeight: !selectedLocation ? 600 : 400,
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            <span>All Rooms</span>
            {!selectedLocation && <Check size={14} color="#008069" />}
          </button>

          {locations.map((loc) => {
            const locKey = loc.code || loc.id;
            const isSelected = selectedLocation === locKey || selectedLocation === loc.id;
            return (
              <button
                key={locKey}
                type="button"
                role="option"
                aria-selected={isSelected}
                data-testid={`stock-room-option-${locKey}`}
                onClick={() => {
                  onSelectLocation(locKey);
                  setOpen(false);
                }}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 10px',
                  border: 'none',
                  borderRadius: 6,
                  backgroundColor: isSelected ? '#F0FDF4' : 'transparent',
                  color: isSelected ? '#008069' : '#111b21',
                  fontSize: 13,
                  fontWeight: isSelected ? 600 : 400,
                  cursor: 'pointer',
                  textAlign: 'left',
                  gap: 8,
                }}
              >
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {loc.name}
                </span>
                {isSelected && <Check size={14} color="#008069" style={{ flexShrink: 0 }} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
