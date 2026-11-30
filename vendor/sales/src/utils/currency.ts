export const getCurrencySymbol = (code?: string, symbol?: string): string => {
  if (symbol) return symbol;
  if (!code || code.toUpperCase() === 'INR') return '₹';
  if (code.toUpperCase() === 'USD') return '$';
  if (code.toUpperCase() === 'EUR') return '€';
  if (code.toUpperCase() === 'GBP') return '£';
  return code;
};
