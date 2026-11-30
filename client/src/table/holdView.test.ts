import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { holdViewStep } from './holdView';
import { cancelDrag, startDrag } from './drag';
import { useUI } from './ui';
import { useTable } from '../store/table';

const view = (me = 's1') =>
  ({
    me: { playerId: me === 's1' ? 'alex' : 'x', seatId: me, spectator: false },
    seats: [
      { id: 's1', playerId: 'alex', name: 'Alex', index: 0 },
      { id: 's2', playerId: 'mike', name: 'Mike', index: 1 },
      { id: 's3', playerId: 'sam', name: 'Sam', index: 2 },
      { id: 's4', playerId: null, name: '', index: 3 },
    ],
    zones: [],
  }) as any;

describe('what a hold over a seat chip does to the view (1.1)', () => {
  it('another player\'s chip shows their table and remembers the table that was on screen', () => {
    expect(holdViewStep({ view: view(), viewSeat: null, dragReturn: null, overSeat: 's2' })).toEqual({ viewSeat: 's2', dragReturn: { seat: null } });
  });

  it('the way back is remembered once: from a third table it stays the table the drag began on', () => {
    const first = holdViewStep({ view: view(), viewSeat: 's3', dragReturn: null, overSeat: 's2' })!;
    expect(first).toEqual({ viewSeat: 's2', dragReturn: { seat: 's3' } });
    expect(holdViewStep({ view: view(), viewSeat: 's2', dragReturn: first.dragReturn, overSeat: 's1' })).toEqual({ viewSeat: 's3', dragReturn: { seat: 's3' } });
    expect(holdViewStep({ view: view(), viewSeat: 's2', dragReturn: first.dragReturn, overSeat: 's3' })).toEqual({ viewSeat: 's3', dragReturn: { seat: 's3' } });
  });

  it('nothing changes for the table already shown, an empty seat, or my own chip when the view was never switched', () => {
    expect(holdViewStep({ view: view(), viewSeat: 's2', dragReturn: { seat: null }, overSeat: 's2' })).toBeNull();
    expect(holdViewStep({ view: view(), viewSeat: null, dragReturn: null, overSeat: 's4' })).toBeNull();
    expect(holdViewStep({ view: view(), viewSeat: null, dragReturn: null, overSeat: 's1' })).toBeNull(); // my own table is shown
    expect(holdViewStep({ view: view(), viewSeat: 's3', dragReturn: null, overSeat: 's1' })).toBeNull(); // viewed Sam by choice: no way back to remember
  });

  it('holding over my own chip while another table is shown goes back to the remembered table', () => {
    expect(holdViewStep({ view: view(), viewSeat: 's2', dragReturn: { seat: null }, overSeat: 's1' })).toEqual({ viewSeat: null, dragReturn: { seat: null } });
  });
});

describe('the drag switches the view after the hold and returns it afterwards (1.1)', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'performance'] }); // the hold timer and its clock
    (document as any).elementsFromPoint ??= () => []; // jsdom has none: nothing is under the finger
    useTable.setState({ view: view() } as never);
    useUI.setState({ viewSeat: null, dragReturn: null, drag: null, openZone: null });
  });
  afterEach(() => {
    cancelDrag();
    vi.useRealTimers();
    useTable.setState({ view: null } as never);
  });
  const over = (seat: string) => useUI.setState({ drag: { ...useUI.getState().drag!, over: { kind: 'seat', seat } } });

  it('passing over a chip without holding changes nothing; holding switches; a cancel returns', () => {
    startDrag(['h1'], 'hand:s1', 10, 10);
    over('s2');
    vi.advanceTimersByTime(120); // well under the dwell time
    expect(useUI.getState().viewSeat).toBeNull();
    vi.advanceTimersByTime(400);
    expect(useUI.getState().viewSeat).toBe('s2');
    expect(useUI.getState().dragReturn).toEqual({ seat: null });
    cancelDrag();
    expect(useUI.getState().viewSeat).toBeNull();
    expect(useUI.getState().dragReturn).toBeNull();
  });

  it('a drag that began on a third table returns to it', () => {
    useUI.setState({ viewSeat: 's3' });
    startDrag(['h1'], 'hand:s1', 10, 10);
    over('s2');
    vi.advanceTimersByTime(500);
    expect(useUI.getState().viewSeat).toBe('s2');
    cancelDrag();
    expect(useUI.getState().viewSeat).toBe('s3');
  });

  it('holding over my own chip returns early and the drag carries on', () => {
    startDrag(['h1'], 'hand:s1', 10, 10);
    over('s2');
    vi.advanceTimersByTime(500);
    expect(useUI.getState().viewSeat).toBe('s2');
    over('s1');
    vi.advanceTimersByTime(500);
    expect(useUI.getState().viewSeat).toBeNull();
    expect(useUI.getState().drag).not.toBeNull();
    cancelDrag();
    expect(useUI.getState().viewSeat).toBeNull();
  });
});

describe('a drag follows its own finger when the board changes under it (1.1)', () => {
  beforeEach(() => {
    (document as any).elementsFromPoint ??= () => [];
    useTable.setState({ view: view() } as never);
    useUI.setState({ viewSeat: null, dragReturn: null, drag: null, openZone: null });
  });
  afterEach(() => {
    cancelDrag();
    useTable.setState({ view: null } as never);
  });
  const fire = (type: string, id: number) => {
    const e = new MouseEvent(type, { bubbles: true, clientX: 50, clientY: 60 });
    Object.defineProperty(e, 'pointerId', { value: id });
    return e;
  };

  it('the lift of the carrying finger ends the drag even though no element holds it, and another finger does not', () => {
    document.dispatchEvent(fire('pointerdown', 7)); // the carrying finger
    startDrag(['h1'], 'hand:s1', 10, 10);
    window.dispatchEvent(fire('pointermove', 7));
    expect(useUI.getState().drag).toMatchObject({ x: 50, y: 60 }); // followed at window level
    window.dispatchEvent(fire('pointerup', 9)); // some other finger
    expect(useUI.getState().drag).not.toBeNull();
    window.dispatchEvent(fire('pointerup', 7));
    expect(useUI.getState().drag).toBeNull();
  });

  it('a cancel of the carrying finger ends it and returns a switched view', () => {
    document.dispatchEvent(fire('pointerdown', 3));
    startDrag(['h1'], 'hand:s1', 10, 10);
    useUI.setState({ viewSeat: 's2', dragReturn: { seat: null } });
    window.dispatchEvent(fire('pointercancel', 3));
    expect(useUI.getState().drag).toBeNull();
    expect(useUI.getState().viewSeat).toBeNull();
  });
});
