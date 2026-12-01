import { describe, expect, it } from 'vitest';
import { seatStatus } from './Seats';

const view = { me: { seatId: 's9' }, hostId: 'dave' } as any;
const seat = (over: Record<string, unknown>) => ({ id: 's1', index: 0, playerId: 'dave', name: 'Dave', connected: false, disconnected: true, guest: false, phoneHost: false, handCount: 5, ...over }) as any;

describe('seat chip status on a shared phone (2.1)', () => {
  it('a host whose phone has guests, and a guest, are on a shared phone, not disconnected', () => {
    expect(seatStatus(view, seat({ phoneHost: true }), null)).toBe('Dave, host, on a shared phone: 5 cards in hand');
    expect(seatStatus(view, seat({ guest: true, playerId: 'sally', name: 'Sally' }), null)).toBe('Sally, on a shared phone: 5 cards in hand');
  });
  it('an ordinary player who dropped is disconnected, and a connected host is plain', () => {
    expect(seatStatus(view, seat({}), null)).toBe('Dave, host, disconnected: 5 cards in hand');
    expect(seatStatus(view, seat({ connected: true, disconnected: false, phoneHost: true }), null)).toBe('Dave, host: 5 cards in hand');
  });
});
