import { getDefaultBackendUrl, resolveMediaUrl } from '@geeksman/core-ui';

export const isImageUrl = (url: string) => {
  if (!url) return false;
  const cleanUrl = url.toLowerCase().split('?')[0];
  return cleanUrl.endsWith('.png') || 
         cleanUrl.endsWith('.jpg') || 
         cleanUrl.endsWith('.jpeg') || 
         cleanUrl.endsWith('.gif') || 
         cleanUrl.endsWith('.webp') || 
         cleanUrl.endsWith('.svg') || 
         cleanUrl.endsWith('.bmp') ||
         cleanUrl.includes('/media/file/') ||
         url.startsWith('data:image/');
};

export const getAbsoluteMediaUrl = (url: string) => {
  if (!url) return '';
  return resolveMediaUrl(url);
};

export const formatStaffName = (staff: any, staffList?: any[]): string => {
  if (!staff) return 'Unassigned';
  if (typeof staff === 'string') {
    if (staffList && Array.isArray(staffList)) {
      const found = staffList.find(s => s && (s.id === staff || s.employee_id === staff || s.user_id === staff));
      if (found) return formatStaffName(found);
    }
    // If it's a UUID string, avoid displaying raw UUID to user
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(staff)) {
      return 'Staff Member';
    }
    return staff;
  }
  if (staff.display_name) return staff.display_name;
  if (staff.name && staff.name !== 'Support Agent') return staff.name;
  const fullName = [staff.first_name, staff.last_name].filter(Boolean).join(' ');
  if (fullName) return fullName;
  if (staff.username) return staff.username;
  if (staff.email) return staff.email;
  if (staff.name) return staff.name;
  if (staff.id && staffList && Array.isArray(staffList)) {
    const found = staffList.find(s => s && (s.id === staff.id || s.employee_id === staff.id));
    if (found && (found.display_name || found.name)) return found.display_name || found.name;
  }
  return 'Staff Member';
};
