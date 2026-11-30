import { afterEach, describe, expect, it } from 'vitest';
import { startServer, Client, until, type TestServer } from './harness.js';
import { tableWith } from './fixtures.js';

let srv: TestServer;
afterEach(async () => {
  await srv?.stop();
});

const handOf = (c: Client, seatId: string) => c.table!.zones.find((z) => z.id === `hand:${seatId}`)!.cards;

describe('open-hands-show (1.1)', () => {
  it('a look at another hand needs open hands, is private to the looker and logged without naming cards, and ends when open hands is turned off', async () => {
    srv = await startServer();
    const a = await Client.connect(srv, 'Alex');
    const b = await Client.connect(srv, 'Remy');
    const k = await Client.connect(srv, 'Kim');
    await tableWith(srv, a, [b, k]);
    await a.act({ type: 'draw', zone: a.zone('Standard').id, count: 3, from: 'top' });
    const aSeat = a.table!.me.seatId!;
    await until(() => handOf(b, aSeat).length === 3);

    // open hands off: refused
    const refused = await b.act({ type: 'peek', cards: handOf(b, aSeat).map((c) => c.h) });
    expect(refused.ok).toBe(false);

    // open hands on: Remy looks, and only Remy sees the fronts
    await a.act({ type: 'settings', openHands: true });
    await until(() => b.table!.settings.openHands === true);
    const ok = await b.act({ type: 'peek', cards: handOf(b, aSeat).map((c) => c.h) });
    expect(ok.ok).toBe(true);
    await until(() => handOf(b, aSeat).every((c) => c.known));
    expect(handOf(b, aSeat).every((c) => c.peeked)).toBe(true);
    expect(handOf(k, aSeat).some((c) => c.known)).toBe(false); // Kim sees nothing
    expect(handOf(a, aSeat).every((c) => c.known)).toBe(true); // the owner always sees their own
    // everyone is told that Remy peeked at 3 cards in Alex's hand, and no card is named
    await until(() => k.table!.log.some((l) => /Remy peeked at 3 cards in Alex's hand/.test(l.text)));

    // turning open hands off ends the look
    await a.act({ type: 'settings', openHands: false });
    await until(() => handOf(b, aSeat).every((c) => !c.known));
    expect(handOf(b, aSeat).some((c) => c.peeked)).toBe(false);
  });
});
