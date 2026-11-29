import React from 'react';
import { PurchaseTimelineEvent } from '../../hooks/usePurchaseAgent';
import { PurchaseAgentStreamCard } from './PurchaseAgentStreamCard';
import { ChevronLeft, ChevronRight, Activity, ShieldCheck, ShoppingCart } from 'lucide-react';
import './PurchaseAgent.css';

export interface PurchaseAgentStreamProps {
  events: PurchaseTimelineEvent[];
  isContracted: boolean;
  onToggleContract: () => void;
  onSelectDocNumber?: (docNum: string) => void;
}

export const PurchaseAgentStream: React.FC<PurchaseAgentStreamProps> = ({
  events,
  isContracted,
  onToggleContract,
  onSelectDocNumber,
}) => {
  if (isContracted) {
    return (
      <div 
        className="purchase-agent-col-right contracted w-14 border-l border-slate-200 bg-slate-50/80 flex flex-col items-center py-4 justify-between select-none transition-all duration-300"
        style={{ width: 56, minWidth: 56, maxWidth: 56, flexShrink: 0, display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', transitionTimingFunction: 'cubic-bezier(0.25, 0.1, 0.25, 1)' }}
      >
        <div className="flex flex-col items-center gap-3">
          {/* Agent Avatar Icon */}
          <div 
            onClick={onToggleContract}
            className="relative cursor-pointer group"
            title="Expand Activity Timeline"
          >
            <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shadow-md group-hover:scale-105 transition-transform">
              <ShoppingCart size={18} />
            </div>
            {/* Live Indicator Dot */}
            <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 border-2 border-white ring-1 ring-emerald-500/20" />
          </div>

          {events.length > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
              {events.length}
            </span>
          )}
        </div>

        {/* Expand Toggle Button */}
        <button
          onClick={onToggleContract}
          className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 transition-colors"
          title="Expand Activity Stream"
        >
          <ChevronLeft size={18} />
        </button>
      </div>
    );
  }

  return (
    <div 
      className="purchase-agent-col-right w-80 sm:w-96 border-l border-slate-200 bg-slate-50/50 flex flex-col h-full overflow-hidden transition-all duration-300"
      style={{ width: 340, minWidth: 300, maxWidth: 380, flexShrink: 0, display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', transitionTimingFunction: 'cubic-bezier(0.25, 0.1, 0.25, 1)' }}
    >
      {/* Stream Header */}
      <div className="p-3.5 border-b border-slate-200 flex items-center justify-between bg-white">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <Activity size={16} />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-800 leading-tight">Procurement Stream</h3>
            <p className="text-[10px] text-slate-400">{events.length} chronological events</p>
          </div>
        </div>

        <button
          onClick={onToggleContract}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          title="Contract to Avatar Mode"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Events Stream Feed */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
        {events.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400">
            <ShieldCheck size={32} className="text-slate-300 mb-2" />
            <p className="text-xs font-medium">No activity events yet</p>
            <p className="text-[11px] text-slate-400 mt-1">Actions on POs and Invoices will record here.</p>
          </div>
        ) : (
          events.map((ev) => (
            <PurchaseAgentStreamCard
              key={ev.id}
              event={ev}
              onClickDoc={onSelectDocNumber}
            />
          ))
        )}
      </div>
    </div>
  );
};
