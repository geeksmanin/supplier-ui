/**
 * CommonJS export of dateUtils for Node.js runtime and unit testing.
 */

function parseDate(val) {
  if (val === null || val === undefined || val === '') return null;
  if (val instanceof Date) {
    return isNaN(val.getTime()) ? null : val;
  }
  if (typeof val === 'number') {
    if (val <= 0 || isNaN(val)) return null;
    const d = new Date(val);
    return isNaN(d.getTime()) ? null : d;
  }
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return null;
    const normalized = trimmed.includes(' ') && !trimmed.includes('T') ? trimmed.replace(' ', 'T') : trimmed;
    const d = new Date(normalized);
    return isNaN(d.getTime()) ? null : d;
  }
  return null;
}

function isSameDay(d1, d2) {
  const date1 = parseDate(d1);
  const date2 = parseDate(d2);
  if (!date1 || !date2) return false;
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
}

function formatDateDivider(val) {
  const d = parseDate(val);
  if (!d) return '';

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(d.getFullYear(), d.getMonth(), d.getDate());

  const diffMs = today.getTime() - target.getTime();
  const diffDays = Math.round(diffMs / (24 * 60 * 60 * 1000));

  if (diffDays <= 0) {
    return 'Today';
  }
  if (diffDays === 1) {
    return 'Yesterday';
  }

  const day = String(d.getDate()).padStart(2, '0');
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const month = monthNames[d.getMonth()];
  const year = d.getFullYear();

  return `${day} ${month} ${year}`;
}

function getMessageDate(msg) {
  if (!msg) return null;
  if (msg._createdAt && typeof msg._createdAt === 'number' && msg._createdAt > 0) {
    const d = new Date(msg._createdAt);
    if (!isNaN(d.getTime())) return d;
  }
  const rawCandidate = msg.createdAt || msg.created_at || msg.CreatedAt;
  if (rawCandidate) {
    const d = parseDate(rawCandidate);
    if (d) return d;
  }
  if (msg.timestamp) {
    const d = parseDate(msg.timestamp);
    if (d) return d;
  }
  return null;
}

module.exports = {
  parseDate,
  isSameDay,
  formatDateDivider,
  getMessageDate,
};
