export const parseAddressString = (val: any): string => {
  if (!val) return '';
  let obj = val;
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return '';
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
      try {
        obj = JSON.parse(trimmed);
      } catch {
        return trimmed;
      }
    } else {
      return trimmed;
    }
  }
  if (obj && typeof obj === 'object') {
    if (Array.isArray(obj)) {
      const parsedArray = obj.map(item => parseAddressString(item)).filter(Boolean);
      return parsedArray.join(' | ');
    }
    if (obj.full_address && typeof obj.full_address === 'string') {
      return obj.full_address;
    }
    if (obj.address) {
      return parseAddressString(obj.address);
    }
    const parts = [
      obj.door_no || obj.doorNo || obj.flat_no || obj.building,
      obj.street || obj.street_name || obj.address_line1 || obj.line1 || obj.address1,
      obj.address_line2 || obj.line2 || obj.address2,
      obj.landmark,
      obj.area || obj.locality,
      obj.city || obj.town || obj.district,
      obj.state || obj.province,
      obj.postal_code || obj.pincode || obj.zip_code || obj.zip,
      obj.country,
    ].filter(v => typeof v === 'string' && (v as string).trim().length > 0);

    if (parts.length > 0) return parts.join(', ');

    const genericParts = Object.entries(obj)
      .filter(([k, v]) => typeof v === 'string' && (v as string).trim().length > 0 && !['id', 'created_at', 'updated_at', 'deleted_at', 'type', 'is_default'].includes(k))
      .map(([, v]) => (v as string).trim());
    if (genericParts.length > 0) return genericParts.join(', ');
  }
  return String(val || '').trim();
};
