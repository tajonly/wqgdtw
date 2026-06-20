/**
 * Fare logic for Windsor <-> DTW transfers.
 *
 * Tiered flat rate:
 *   - up to 4 passengers AND up to 2 large bags ............... STANDARD_FARE
 *   - any larger group (5+ passengers) OR more than 2 bags .... LARGE_FARE
 *
 * Prices are CAD and cover the trip in either direction. To change rates,
 * edit the constants below -- this is the single source of truth used by
 * both the booking form preview and the server action snapshot.
 */
export const STANDARD_FARE_CAD = 85;
export const LARGE_FARE_CAD = 110;

export const STANDARD_MAX_PASSENGERS = 4;
export const STANDARD_MAX_BAGS = 2;

export type FareTier = "standard" | "large";

export interface FareQuote {
  tier: FareTier;
  amountCad: number;
  /** Human-readable explanation of why this tier applies. */
  label: string;
}

export function computeFare(
  passengers: number,
  bags: number,
): FareQuote {
  const isLarge =
    passengers > STANDARD_MAX_PASSENGERS || bags > STANDARD_MAX_BAGS;
  if (isLarge) {
    return {
      tier: "large",
      amountCad: LARGE_FARE_CAD,
      label: `Large group fare (over ${STANDARD_MAX_PASSENGERS} passengers or ${STANDARD_MAX_BAGS} bags)`,
    };
  }
  return {
    tier: "standard",
    amountCad: STANDARD_FARE_CAD,
    label: `Standard fare (up to ${STANDARD_MAX_PASSENGERS} passengers + ${STANDARD_MAX_BAGS} bags)`,
  };
}
