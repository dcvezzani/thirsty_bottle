import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { pointInRect, slotCount, slotToIndex } from './pileDrop';
import { openable } from './drag';
import { createLens, mirror, uniformIndex } from './scrubLens';

const cards = (...hs: string[]) => hs.map((h) => ({ h }));

describe('pile drop slots (2.1)', () => {
  it('slot 0 is the top and the last slot is the bottom', () => {
    const c = cards('a', 'b', 'c');
    expect(slotCount(c, new Set())).toBe(4);
    expect([0, 1, 2, 3].map((s) => slotToIndex(c, new Set(), s))).toEqual([0, 1, 2, 3]);
    expect(slotToIndex(c, new Set(), 9)).toBe(3); // never past the bottom
    expect(slotToIndex(c, new Set(), -2)).toBe(0);
  });

  it('carried cards are not slots: a slot counts only the cards that stay', () => {
    const c = cards('a', 'b', 'c', 'd');
    const carried = new Set(['b']);
    expect(slotCount(c, carried)).toBe(4); // a, c, d stay: four gaps
    // the full-list index leaves the carried card where it is, so endDrag's subtraction lines up
    expect([0, 1, 2, 3].map((s) => slotToIndex(c, carried, s))).toEqual([0, 1, 3, 4]);
  });

  it('putting a card back where it was is the same slot', () => {
    const c = cards('a', 'b', 'c');
    const carried = new Set(['b']);
    const index = slotToIndex(c, carried, 1); // between a and c
    const before = c.slice(0, index).filter((x) => carried.has(x.h)).length;
    expect(index - before).toBe(1);
    expect(c.findIndex((x) => x.h === 'b')).toBe(index - before);
  });

  it('the slot is the one under the finger through the lens: the right end is the top, the left end the bottom, steps of 15 px are one slot', () => {
    const left = 6;
    const width = 363;
    const c = cards(...Array.from({ length: 30 }, (_, i) => `c${i}`));
    const carried = new Set(['c4']);
    const n = slotCount(c, carried); // 29 staying cards + the bottom
    expect(n).toBe(30);
    const x0 = left + 200;
    const lens = createLens(n, left, width, { x: x0, card: uniformIndex(n, left, width, x0) });
    // the whole pile in one slide, ends included
    expect(slotToIndex(c, carried, mirror(n, lens.indexAt(left + width - 1)))).toBe(0); // the top slot is at the right end
    expect(slotToIndex(c, carried, mirror(n, lens.indexAt(left)))).toBe(30); // after the last card: the bottom, at the left end
    // inside the lens each 15 px is one slot
    const s0 = mirror(n, lens.indexAt(x0));
    expect(mirror(n, lens.indexAt(x0 + 15))).toBe(s0 - 1); // right is toward the top
    expect(mirror(n, lens.indexAt(x0 - 15))).toBe(s0 + 1);
    // and the index in the full list never lands on the carried card's own place twice
    const idx = [s0 - 1, s0, s0 + 1].map((s) => slotToIndex(c, carried, s));
    expect(new Set(idx).size).toBe(3);
  });
});

describe('which zones open under a held drag (1.1)', () => {
  beforeAll(() => {
    // jsdom has no CSS.escape
    (globalThis as any).CSS ??= { escape: (v: string) => v.replace(/[^\w-]/g, '\\$&') };
  });
  afterEach(() => {
    document.body.innerHTML = '';
  });
  const zone = (id: string, cls: string, count: number) => {
    const el = document.createElement('section');
    el.className = `zone ${cls}`;
    el.setAttribute('data-drop-zone', id);
    el.setAttribute('data-count', String(count));
    document.body.appendChild(el);
  };

  it('a fit-width spread opens, as before', () => {
    zone('s1', 'zone-spread w-fit', 3);
    expect(openable('s1')).toBe(true);
  });

  it('a pile with cards opens, an empty pile does not', () => {
    zone('p1', 'zone-pile w-fit', 20);
    zone('p2', 'zone-pile w-fit', 0);
    expect(openable('p1')).toBe(true);
    expect(openable('p2')).toBe(false);
  });

  it('other zones still do not open', () => {
    zone('c1', 'zone-column w-fit', 5);
    zone('f1', 'zone-free w-full', 5);
    zone('s2', 'zone-spread w-full', 5);
    expect(openable('c1')).toBe(false);
    expect(openable('f1')).toBe(false);
    expect(openable('s2')).toBe(false);
  });
});

describe('the fan row keeps a drop on its pile (1.1)', () => {
  const rect = { left: 6, right: 369, top: 100, bottom: 190 };
  it('a point inside the row, or within the margin of it, is in', () => {
    expect(pointInRect(rect, 200, 140)).toBe(true);
    expect(pointInRect(rect, 300, 195, 16)).toBe(true);
  });
  it('a point outside the row closes the pile', () => {
    expect(pointInRect(rect, 200, 230, 16)).toBe(false);
    expect(pointInRect(rect, 400, 140, 16)).toBe(false);
  });
});
