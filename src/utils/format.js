/**
 * Formatting Utilities for Indian Currency & Device-Local Dates
 */

export const parseServerDate = (dateInput) => {
  if (!dateInput) return null;
  if (dateInput instanceof Date) return Number.isNaN(dateInput.getTime()) ? null : dateInput;
  const raw = String(dateInput).trim();
  if (!raw) return null;
  // Normalize space-separated SQL timestamps and treat timezone-naive strings as UTC
  let normalized = raw.includes('T') ? raw : raw.replace(' ', 'T');
  const hasTz = /([zZ]|[+-]\d{2}:?\d{2})$/.test(normalized);
  if (!hasTz && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(normalized)) {
    normalized += 'Z';
  }
  const d = new Date(normalized);
  return Number.isNaN(d.getTime()) ? null : d;
};

export const formatCurrency = (amount) => {
  const num = Number(amount) || 0;
  return `\u20B9${num.toLocaleString('en-IN')}`;
};

export const formatDate = (dateStr) => {
  if (!dateStr) return '';
  try {
    const d = parseServerDate(dateStr);
    if (!d) return String(dateStr);
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return String(dateStr);
  }
};

export const formatTime = (dateStr) => {
  if (!dateStr) return '';
  try {
    const d = parseServerDate(dateStr);
    if (!d) return String(dateStr);
    return d.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return String(dateStr);
  }
};
