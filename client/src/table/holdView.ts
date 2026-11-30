import type { TableView } from '@vct/shared';
import { shownSeat, viewRotation } from './ui';

/**
 * hold-to-view-table: what a carried drag that has rested over a seat chip does to the board's view. Holding over another
 * player's chip shows that player's table (remembering the table that was on screen when the drag began, once); holding over
 * the player's own chip, which is in the bar while another table is shown, goes back to the remembered table. Pure.
 */
export interface HoldView {
  viewSeat: string | null;
  /** The table to return to when the drag ends: `{ seat }` is the viewSeat to restore (null = the player's own). */
  dragReturn: { seat: string | null } | null;
}

export function holdViewStep(args: { view: TableView; viewSeat: string | null; dragReturn: { seat: string | null } | null; overSeat: string }): HoldView | null {
  const { view, viewSeat, dragReturn, overSeat } = args;
  const shown = shownSeat(view, viewSeat);
  if (overSeat === shown || !viewRotation(view).includes(overSeat)) return null;
  if (overSeat === view.me.seatId) {
    // back to where the player was looking when the drag began (nothing to go back to if the view was never switched)
    return dragReturn ? { viewSeat: dragReturn.seat, dragReturn } : null;
  }
  return { viewSeat: overSeat, dragReturn: dragReturn ?? { seat: viewSeat } };
}
