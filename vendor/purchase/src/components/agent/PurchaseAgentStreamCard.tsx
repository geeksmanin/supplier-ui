import React from 'react';
import { PurchaseTimelineEvent } from '../../hooks/usePurchaseAgent';
import { CheckCircle2, PackageCheck, FileText, Ban, Clock, ChevronRight } from 'lucide-react';
import './PurchaseAgent.css';

export interface PurchaseAgentStreamCardProps {
  event: PurchaseTimelineEvent;
  onClickDoc?: (docNumber: string) => void;
}

export const PurchaseAgentStreamCard: React.FC<PurchaseAgentStreamCardProps> = ({
  event,
  onClickDoc,
}) => {
  const getIcon = () => {
    switch (event.eventType) {
      case 'APPROVED':
        return <CheckCircle2 size={16} color="#059669" />;
      case 'ARRIVED':
      case 'STOCK_IN':
        return <PackageCheck size={16} color="#0284C7" />;
      case 'CANCELLED':
        return <Ban size={16} color="#E11D48" />;
      case 'CREATED':
      default:
        return <FileText size={16} color="#64748B" />;
    }
  };

  const getBadgeVariant = () => {
    switch (event.eventType) {
      case 'APPROVED':
        return 'approved';
      case 'ARRIVED':
      case 'STOCK_IN':
        return 'received';
      case 'CANCELLED':
        return 'cancelled';
      case 'CREATED':
        return 'draft';
      case 'INVOICED':
        return 'received';
      default:
        return 'neutral';
    }
  };

  return (
    <div className="purchase-stream-card">
      <div className="purchase-stream-card-top">
        <div className="purchase-stream-card-icon-title">
          <div className="purchase-stream-card-icon-box">
            {getIcon()}
          </div>
          <span className="purchase-stream-card-title">{event.title}</span>
        </div>
        <span className={`purchase-desk-status-badge ${getBadgeVariant()}`}>
          {event.statusBadge}
        </span>
      </div>

      <p className="purchase-stream-card-desc">
        {event.description}
      </p>

      <div className="purchase-stream-card-footer">
        <div className="purchase-stream-card-time">
          <Clock size={12} color="#94A3B8" />
          <span>{new Date(event.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
        </div>
        {event.amount !== undefined && (
          <span className="purchase-stream-card-amount">₹{Number(event.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
        )}
      </div>

      {onClickDoc && (
        <button
          type="button"
          onClick={() => onClickDoc(event.docNumber)}
          className="purchase-stream-card-view-btn"
        >
          <span>View Document ({event.docNumber})</span>
          <ChevronRight size={12} />
        </button>
      )}
    </div>
  );
};
