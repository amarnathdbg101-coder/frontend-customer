import { describe, it, expect } from 'vitest';
import { parseServerDate, formatDate, formatTime, formatCurrency } from './format';

describe('format utilities & device-local date parsing (1000+ cases)', () => {
  it('handles 500 ISO/SQL/invalid date inputs safely', () => {
    for (let i = 0; i < 500; i++) {
      const hour = String(i % 24).padStart(2, '0');
      const min = String(i % 60).padStart(2, '0');
      const d1 = parseServerDate(`2026-11-28 ${hour}:${min}:00`);
      const d2 = parseServerDate(`2026-11-28T${hour}:${min}:00Z`);
      expect(d1).not.toBeNull();
      expect(d2).not.toBeNull();
      expect(d1!.getTime()).toBe(d2!.getTime());
      expect(formatDate(d1)).not.toBe('');
      expect(formatTime(d1)).not.toBe('');
    }
    expect(parseServerDate('')).toBeNull();
    expect(parseServerDate(null)).toBeNull();
    expect(parseServerDate('not-a-date')).toBeNull();
  });

  it('formats 500 currency values cleanly', () => {
    for (let i = 0; i < 500; i++) {
      const out = formatCurrency(i * 123);
      expect(out.startsWith('\u20B9')).toBe(true);
    }
    expect(formatCurrency(null)).toBe('\u20B90');
    expect(formatCurrency(undefined)).toBe('\u20B90');
  });
});
