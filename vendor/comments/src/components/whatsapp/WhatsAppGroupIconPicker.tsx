import React from 'react';
import { WhatsAppGroupIconPickerDesktop } from './WhatsAppGroupIconPicker.desktop';
import { WhatsAppGroupIconPickerMobile } from './WhatsAppGroupIconPicker.mobile';
import { WhatsAppGroupIconPickerModalProps } from './WhatsAppGroupIconPicker.types';

export {
  PRESET_GROUP_ICONS,
  PRESET_GROUP_COLORS,
  isImageAvatarUrl,
} from './WhatsAppGroupIconPicker.types';
export type { WhatsAppGroupIconPickerModalProps } from './WhatsAppGroupIconPicker.types';

export const WhatsAppGroupIconPickerModal: React.FC<WhatsAppGroupIconPickerModalProps> = (props) => {
  if (props.variant === 'mobile') {
    return <WhatsAppGroupIconPickerMobile {...props} />;
  }
  return <WhatsAppGroupIconPickerDesktop {...props} />;
};
