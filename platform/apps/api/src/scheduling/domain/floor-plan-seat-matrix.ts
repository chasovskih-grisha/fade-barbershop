/** Multi-shop floor plan, seat matrix and walk-in assignment (T-5029). */
import type { FloorPlanResult, FloorPlanState, FloorSeat, FloorSummary } from './floor-plan.types';

export type {
  FloorPlanFailure,
  FloorPlanResult,
  FloorPlanState,
  FloorSeat,
  FloorSummary,
  SeatAssignment,
  SeatStatus,
} from './floor-plan.types';
export { moveClient, releaseSeat, seatClient, seatNextFromLounge } from './floor-plan-seating';

/** Builds a floor plan, rejecting duplicate ids and stacked seats. */
export function createFloorPlan(seats: readonly FloorSeat[]): FloorPlanResult {
  const ids = new Set<string>();
  const positions = new Set<string>();
  for (const seat of seats) {
    if (ids.has(seat.id)) return { ok: false, reason: 'duplicate_seat' };
    const position = `${seat.col}:${seat.row}`;
    if (positions.has(position)) return { ok: false, reason: 'duplicate_position' };
    ids.add(seat.id);
    positions.add(position);
  }
  return {
    ok: true,
    state: { seats: [...seats], assignments: [], waitingClientIds: [], revision: 1 },
  };
}

export function addWaitingClient(state: FloorPlanState, clientId: string): FloorPlanState {
  if (state.waitingClientIds.includes(clientId)) return state;
  return {
    ...state,
    waitingClientIds: [...state.waitingClientIds, clientId],
    revision: state.revision + 1,
  };
}

export function summarizeFloor(state: FloorPlanState): FloorSummary {
  const occupied = state.seats.filter((seat) => seat.status === 'occupied').length;
  const free = state.seats.filter((seat) => seat.status === 'free').length;
  const cleaning = state.seats.filter((seat) => seat.status === 'cleaning').length;
  const available = occupied + free;
  return {
    totalSeats: state.seats.length,
    occupied,
    free,
    cleaning,
    waiting: state.waitingClientIds.length,
    occupancyRate: available === 0 ? 0 : occupied / available,
  };
}
