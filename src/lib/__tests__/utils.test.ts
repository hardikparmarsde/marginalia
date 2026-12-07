import { cn, uid, formatRelative, colorFor, initialsFor } from '../utils';

describe('cn', () => {
  it('joins truthy classes', () => {
    expect(cn('a', 'b', false && 'c', null, 'd')).toBe('a b d');
  });
  it('supports conditional record form', () => {
    expect(cn({ a: true, b: false, c: true })).toBe('a c');
  });
});

describe('uid', () => {
  it('produces unique prefixed ids', () => {
    const ids = new Set(Array.from({ length: 50 }, () => uid('x_')));
    expect(ids.size).toBe(50);
    for (const id of ids) expect(id.startsWith('x_')).toBe(true);
  });
  it('defaults prefix to empty string', () => {
    expect(uid()).toMatch(/^[a-z0-9]+$/);
  });
});

describe('formatRelative', () => {
  it('shows "just now" within 10 seconds', () => {
    expect(formatRelative(Date.now() - 1000)).toBe('just now');
  });
  it('switches to seconds, minutes, hours, days', () => {
    const now = Date.now();
    expect(formatRelative(now - 20 * 1000)).toMatch(/s ago$/);
    expect(formatRelative(now - 5 * 60 * 1000)).toMatch(/m ago$/);
    expect(formatRelative(now - 3 * 60 * 60 * 1000)).toMatch(/h ago$/);
    expect(formatRelative(now - 2 * 24 * 60 * 60 * 1000)).toMatch(/d ago$/);
  });
});

describe('colorFor', () => {
  it('is deterministic for the same seed', () => {
    expect(colorFor('hardik')).toBe(colorFor('hardik'));
  });
  it('returns a hex-ish color', () => {
    expect(colorFor('x')).toMatch(/^#[0-9a-f]{3,6}$/i);
  });
});

describe('initialsFor', () => {
  it('uses first + last for multi-word names', () => {
    expect(initialsFor('Hardik Parmar')).toBe('HP');
  });
  it('takes first two chars for single-word names', () => {
    expect(initialsFor('alex')).toBe('AL');
  });
  it('handles extra whitespace', () => {
    expect(initialsFor('  jane   doe  ')).toBe('JD');
  });
});
