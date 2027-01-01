import {
  Culture,
  Espionage,
  Food,
  Gold,
  Production,
  Research,
  Trade,
} from '../Yields';
import Yield from '@civ-clone/core-yield/Yield';

/** What each thing the tables have a city make is here: first what its tiles make, then what its commerce goes to. */
export const yieldTypes: Record<
  string,
  new (value: number, provider: string) => Yield
> = {
  food: Food,
  production: Production,
  commerce: Trade,
  gold: Gold,
  research: Research,
  culture: Culture,
  espionage: Espionage,
};

/** One yield of each thing in `amounts`, for `provider`. */
export const yieldsOf = (amounts: object | undefined, provider: string) =>
  Object.entries(amounts ?? {})
    .filter(([, amount]) => amount !== 0)
    .map(([kind, amount]) => new yieldTypes[kind](amount, provider));
