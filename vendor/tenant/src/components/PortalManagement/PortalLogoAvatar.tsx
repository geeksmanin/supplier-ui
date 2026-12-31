import React from 'react';
import { POS3DIcon, Portals3DIcon, Samwad3DIcon } from '@geeksman/core-ui';

export interface PortalLogoAvatarProps {
  portalCode: string;
  logoUrl?: string;
  displayName: string;
  size?: number;
  imgClassName?: string;
}

export function getPortalDisplayName(portal?: {
  portal_code?: string;
  display_name?: string;
}): string {
  if (!portal) return '';
  if (
    portal.portal_code === 'customer' &&
    (!portal.display_name || portal.display_name === 'Customer Portal')
  ) {
    return 'Customer';
  }
  return portal.display_name || portal.portal_code || '';
}

export const PortalLogoAvatar: React.FC<PortalLogoAvatarProps> = ({
  portalCode,
  logoUrl,
  displayName,
  size = 44,
  imgClassName = 'ptl-datacard-logo-img',
}) => {
  return (
    <div
      data-testid={`portal-logo-${portalCode}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: `${size}px`,
        height: `${size}px`,
        maxWidth: `${size}px`,
        maxHeight: `${size}px`,
        overflow: 'hidden',
        flexShrink: 0,
      }}
    >
      {logoUrl ? (
        <img
          src={logoUrl}
          alt={displayName}
          className={imgClassName}
          style={{
            width: `${size}px`,
            height: `${size}px`,
            maxWidth: `${size}px`,
            maxHeight: `${size}px`,
            objectFit: 'contain',
            display: 'block',
          }}
        />
      ) : portalCode === 'samwad' ? (
        <Samwad3DIcon size={size} />
      ) : portalCode === 'pos' ? (
        <POS3DIcon size={size} />
      ) : (
        <Portals3DIcon size={size} />
      )}
    </div>
  );
};
