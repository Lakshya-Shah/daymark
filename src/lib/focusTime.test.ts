import { describe, expect, it } from 'vitest';
import { formatFocusTime, secondsUntil } from './focusTime';

describe('focus countdown', () => {
  it('tracks elapsed time after the browser suspends the timer', () => {
    expect(secondsUntil(121_000, 91_430)).toBe(30);
    expect(secondsUntil(121_000, 180_000)).toBe(0);
  });
  it('keeps the final second visible and pads the display', () => {
    expect(formatFocusTime(secondsUntil(121_000, 120_999))).toBe('0:01');
    expect(formatFocusTime(305)).toBe('5:05');
  });
});
