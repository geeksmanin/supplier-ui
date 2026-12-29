import React from 'react';
import { VerifiedBlueTick } from './VerifiedBlueTick';
import { ModernTicketIcon } from '../icons3d/ModernTicketIcon';
import { CustomerProfile3DIcon } from '../icons3d/CustomerProfile3DIcon';
import { MyBusinesses3DIcon } from '../icons3d/MyBusinesses3DIcon';
import { Sales3DIcon } from '../icons3d/Sales3DIcon';
import { Catalogue3DIcon } from '../icons3d/Catalogue3DIcon';
import { Subscription3DIcon } from '../icons3d/Subscription3DIcon';
import { Inventory3DIcon } from '../icons3d/Inventory3DIcon';
import { PurchaseOrder3DIcon } from '../icons3d/PurchaseOrder3DIcon';
import { Samwad3DIcon } from '../icons3d/Samwad3DIcon';
import { Support3DIcon } from '../icons3d/Support3DIcon';
import { HelpDeskIcon } from '../icons3d/HelpDeskIcon';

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
    // 0. Clean modern 3D Help Desk glyph for Support Agent
    if (
      icon === 'ticket' ||
      icon === 'agent-ticket' ||
      icon === 'tickets' ||
      icon === 'support-agent' ||
      icon === 'helpdesk' ||
      icon === 'help-desk' ||
      icon === '🎫'
    ) {
      const s = Math.round(size * 0.72);
      return <HelpDeskIcon size={s} />;
    }

    if (icon === 'agent-support') {
      const s = Math.round(size * 0.76);
      return <Support3DIcon size={s} />;
    }

    if (icon === 'agent-sales' || icon === 'sales') {
      const s = Math.round(size * 0.76);
      return <Sales3DIcon size={s} />;
    }

    if (icon === 'agent-catalog' || icon === 'catalog' || icon === 'catalogue') {
      const s = Math.round(size * 0.76);
      return <Catalogue3DIcon size={s} />;
    }

    if (
      icon === 'agent-customer-subscriptions' ||
      icon === 'agent-subscriptions-manager' ||
      icon === 'subscriptions-manager' ||
      icon === 'subscription' ||
      icon === 'subscriptions' ||
      icon === 'license' ||
      icon === 'licenses' ||
      icon === '📜'
    ) {
      const s = Math.round(size * 0.76);
      return <Subscription3DIcon size={s} />;
    }

    if (icon === 'agent-stock' || icon === 'stock' || icon === 'inventory') {
      const s = Math.round(size * 0.76);
      return <Inventory3DIcon size={s} />;
    }

    if (icon === 'agent-purchase' || icon === 'purchase') {
      const s = Math.round(size * 0.76);
      return <PurchaseOrder3DIcon size={s} />;
    }

    if (icon === 'agent-system' || icon === 'system' || icon === 'samwad') {
      const s = Math.round(size * 0.76);
      return <Samwad3DIcon size={s} />;
    }

    // 0b. High-definition 3D volumetric glyph for Customer Self Profile Agent
    if (
      icon === 'agent-customer-profile' ||
      icon === 'customer-self-profile' ||
      icon === 'my-profile' ||
      icon === 'user-profile'
    ) {
      const s = Math.round(size * 0.78);
      return <CustomerProfile3DIcon size={s} />;
    }

    // 0c. High-definition 3D glyph for My Businesses Agent (Executive Suit + Samwad Orange Touch)
    if (
      icon === 'my-businesses' ||
      icon === 'my-business' ||
      icon === 'agent-customer-profile-business'
    ) {
      const s = Math.round(size * 0.8);
      return <MyBusinesses3DIcon size={s} />;
    }

    // 1. High-definition vector glyph for Support / Triage Agent
    if (icon === '🛠️' || icon === 'tools' || icon === 'support') {
      return (
        <svg
          width={Math.round(size * 0.54)}
          height={Math.round(size * 0.54)}
          viewBox="0 0 24 24"
          fill="none"
          stroke="#2563EB"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
        </svg>
      );
    }
    // 2. High-definition 3D volumetric glyph for Business Profile Manager
    if (
      icon === 'agent-business-profile-manager' ||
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
    // 3. High-definition vector glyph for Subscription / License Manager Agent
    if (
      icon === 'subscriptions-manager' ||
      icon === 'subscription' ||
      icon === 'subscriptions' ||
      icon === 'license' ||
      icon === 'licenses' ||
      icon === '📜'
    ) {
      const s = Math.round(size * 0.56);
      return (
        <svg
          width={s}
          height={s}
          viewBox="0 0 24 24"
          fill="none"
          stroke="#2563EB"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
          <path d="M9 7h6" />
          <path d="M9 11h6" />
        </svg>
      );
    }
    // 4. Properly scaled emoji strings
    if (typeof icon === 'string') {
      // Guard: If the string is a slug/identifier longer than 2 chars that wasn't matched above,
      // fallback to robot glyph so raw text never overflows the avatar circle.
      if (icon.length > 2 && !/\p{Extended_Pictographic}/u.test(icon)) {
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
            🤖
          </span>
        );
      }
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
          backgroundColor: bg === 'transparent' ? 'transparent' : '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: bg === 'transparent' ? 'none' : '1px solid rgba(0, 0, 0, 0.08)',
          boxShadow: bg === 'transparent' ? 'none' : '0 2px 6px rgba(0, 0, 0, 0.12), 0 1px 2px rgba(0, 0, 0, 0.06)',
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

      {/* Official Verified Blue Tick Badge Overlay */}
      {isVerified && (
        <div
          style={{
            position: 'absolute',
            bottom: -2,
            right: -2,
            backgroundColor: '#ffffff',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1px',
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
