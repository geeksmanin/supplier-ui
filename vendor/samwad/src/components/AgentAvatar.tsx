import React from 'react';
import { VerifiedBlueTick } from './VerifiedBlueTick';
import { SamvadAssistantAvatar } from './SamvadAssistantAvatar';
import { SubscriptionsManagerAvatar } from './SubscriptionsManagerAvatar';
import { AgentStockAvatar } from './AgentStockAvatar';
import { AgentTaskAvatar } from './AgentTaskAvatar';
import { PurchaseOrder3DIcon, Invoices3DIcon, HelpDeskIcon } from '@geeksman/core-ui';

export interface AgentAvatarProps {
  size?: number;
  icon?: React.ReactNode;
  bg?: string;
  isVerified?: boolean;
  style?: React.CSSProperties;
}

export const AgentAvatar: React.FC<AgentAvatarProps> = ({
  size = 42,
  icon,
  bg = '#FFFFFF',
  isVerified = true,
  style,
}) => {
  const tickSize = Math.max(12, Math.round(size * 0.38));

  const renderIcon = () => {
    if (icon === 'samwad-assistant' || icon === '🤖' || icon === 'system' || icon === 'agent-system') {
      const s = Math.round(size * 0.88);
      return <SamvadAssistantAvatar size={s} />;
    }
    if (icon === 'agent-stock' || icon === 'stock' || icon === '📦' || icon === 'warehouse') {
      const s = Math.round(size * 0.92);
      return <AgentStockAvatar size={s} />;
    }
    if (icon === 'agent-task' || icon === 'task' || icon === '✅') {
      const s = Math.round(size * 0.92);
      return <AgentTaskAvatar size={s} />;
    }
    // 1. Samvad Assistant girl wearing headphones for Staff Customer Care Agent
    if (icon === '🛠️' || icon === 'tools' || icon === 'support' || icon === 'customer-care' || icon === 'agent-support') {
      const s = Math.round(size * 0.88);
      return <SamvadAssistantAvatar size={s} withHeadphones={true} />;
    }
    // 2. High-definition 3D volumetric glyph for Business Profile Manager
    if (
      icon === 'business-profile-manager' ||
      icon === 'business' ||
      icon === 'profile-manager' ||
      icon === '👥' ||
      icon === '🏢'
    ) {
      const s = Math.round(size * 0.62);
      return (
        <svg
          width={s}
          height={s}
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="bpmTop" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="100%" stopColor="#2563EB" />
            </linearGradient>
            <linearGradient id="bpmLeft" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </linearGradient>
            <linearGradient id="bpmRight" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1D4ED8" />
              <stop offset="100%" stopColor="#1E3A8A" />
            </linearGradient>
            <linearGradient id="bpmGlass" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#BAE6FD" />
              <stop offset="100%" stopColor="#38BDF8" />
            </linearGradient>
            <linearGradient id="bpmPillar" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
          </defs>
          <path d="M24 6 L38 14 L24 22 L10 14 Z" fill="url(#bpmTop)" stroke="#1D4ED8" strokeWidth="0.8" />
          <path d="M10 14 L24 22 L24 42 L10 34 Z" fill="url(#bpmLeft)" stroke="#1E3A8A" strokeWidth="0.8" />
          <path d="M24 22 L38 14 L38 34 L24 42 Z" fill="url(#bpmRight)" stroke="#1E3A8A" strokeWidth="0.8" />
          <path d="M13 18 L16 19.8 L16 23.5 L13 21.8 Z" fill="url(#bpmGlass)" />
          <path d="M18 20.8 L21 22.5 L21 26.2 L18 24.5 Z" fill="url(#bpmGlass)" />
          <path d="M13 25 L16 26.8 L16 30.5 L13 28.8 Z" fill="url(#bpmGlass)" />
          <path d="M18 27.8 L21 29.5 L21 33.2 L18 31.5 Z" fill="url(#bpmGlass)" />
          <path d="M27 22.5 L30 20.8 L30 24.5 L27 26.2 Z" fill="url(#bpmGlass)" />
          <path d="M32 19.8 L35 18 L35 21.8 L32 23.5 Z" fill="url(#bpmGlass)" />
          <path d="M27 29.5 L30 27.8 L30 31.5 L27 33.2 Z" fill="url(#bpmGlass)" />
          <path d="M32 26.8 L35 25 L35 28.8 L32 30.5 Z" fill="url(#bpmGlass)" />
          <path d="M22 36 L26 38.3 L26 42 L22 39.7 Z" fill="url(#bpmPillar)" />
          <line x1="24" y1="2" x2="24" y2="6" stroke="#93C5FD" strokeWidth="2" strokeLinecap="round" />
          <circle cx="24" cy="2" r="1.5" fill="#38BDF8" />
        </svg>
      );
    }
    // 3. Custom girl avatar for Subscriptions Manager
    if (
      icon === 'subscriptions-manager' ||
      icon === 'subscription' ||
      icon === 'subscriptions' ||
      icon === '📜'
    ) {
      const s = Math.round(size * 0.88);
      return <SubscriptionsManagerAvatar size={s} />;
    }
    // 3.2 High-definition 3D volumetric glyph for Customer Help Desk Agent
    if (
      icon === 'ticket' ||
      icon === 'agent-ticket' ||
      icon === 'tickets' ||
      icon === 'support-agent' ||
      icon === 'helpdesk' ||
      icon === 'help-desk' ||
      icon === '🎫'
    ) {
      const s = Math.round(size * 0.68);
      return <HelpDeskIcon size={s} />;
    }
    // 3.5 High-definition 3D volumetric glyph for Purchase Agent (aligned with ERP Purchase)
    if (
      icon === 'purchase' ||
      icon === 'agent-purchase' ||
      icon === 'purchase-agent' ||
      icon === 'purchase-order' ||
      icon === 'agent-purchase-order' ||
      icon === 'procurement' ||
      icon === '🛍️'
    ) {
      const s = Math.round(size * 0.68);
      return <PurchaseOrder3DIcon size={s} />;
    }
    if (
      icon === 'purchase-invoice' ||
      icon === 'agent-purchase-invoice' ||
      icon === 'invoice' ||
      icon === 'invoices'
    ) {
      const s = Math.round(size * 0.68);
      return <Invoices3DIcon size={s} />;
    }
    // 4. Properly scaled emoji strings
    if (typeof icon === 'string') {
      return (
        <span
          style={{
            fontSize: Math.round(size * 0.52),
            lineHeight: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            userSelect: 'none',
          }}
        >
          {icon}
        </span>
      );
    }
    // 3. Custom ReactNode icon
    if (icon) {
      return icon;
    }
    // 4. Default Agent Glyph: 3D-styled isometric inventory cube with lighting & depth
    return (
      <svg
        width={Math.round(size * 0.58)}
        height={Math.round(size * 0.58)}
        viewBox="0 0 24 24"
        fill="none"
      >
        <defs>
          <linearGradient id="cubeTop" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#0284C7" />
          </linearGradient>
          <linearGradient id="cubeLeft" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#0369A1" />
          </linearGradient>
          <linearGradient id="cubeRight" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0369A1" />
            <stop offset="100%" stopColor="#075985" />
          </linearGradient>
        </defs>
        {/* Top facet (illuminated sky blue) */}
        <path
          d="M12 2.5 L20.5 7.4 L12 12.3 L3.5 7.4 Z"
          fill="url(#cubeTop)"
          stroke="#0284C7"
          strokeWidth="0.75"
        />
        {/* Left facet (medium ocean blue) */}
        <path
          d="M3.5 7.4 L12 12.3 L12 21.5 L3.5 16.6 Z"
          fill="url(#cubeLeft)"
          stroke="#0369A1"
          strokeWidth="0.75"
        />
        {/* Right facet (deep navy blue) */}
        <path
          d="M12 12.3 L20.5 7.4 L20.5 16.6 L12 21.5 Z"
          fill="url(#cubeRight)"
          stroke="#075985"
          strokeWidth="0.75"
        />
        {/* Package seal / tape highlight */}
        <path
          d="M7.75 4.95 L16.25 9.85"
          stroke="rgba(255, 255, 255, 0.7)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>
    );
  };

  return (
    <div
      style={{
        position: 'relative',
        width: size,
        height: size,
        flexShrink: 0,
        ...style,
      }}
    >
      {/* Crisp Solid White Card with Apple HIG Squircle */}
      <div
        style={{
          width: '100%',
          height: '100%',
          borderRadius: Math.round(size * 0.28), // Continuous Apple squircle ratio
          backgroundColor: 'var(--surface-primary, white)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: '1px solid rgba(0, 0, 0, 0.08)',
          boxShadow: '0 2px 6px rgba(0, 0, 0, 0.12), 0 1px 2px rgba(0, 0, 0, 0.06)',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        {/* Soft subtle tint overlay if custom bg is specified */}
        {bg && bg !== 'transparent' && bg !== '#FFFFFF' && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: bg,
              opacity: 0.15,
              pointerEvents: 'none',
            }}
          />
        )}
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {renderIcon()}
        </div>
      </div>

      {/* Verified Blue Tick positioned at bottom-right corner */}
      {isVerified && (
        <div
          style={{
            position: 'absolute',
            bottom: -2,
            right: -2,
            backgroundColor: 'var(--surface-primary, white)',
            borderRadius: '50%',
            padding: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 1px 3px rgba(0,0,0,0.22)',
            zIndex: 2,
          }}
        >
          <VerifiedBlueTick size={tickSize} />
        </div>
      )}
    </div>
  );
};
