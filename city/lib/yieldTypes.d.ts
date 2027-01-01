import Yield from '@civ-clone/core-yield/Yield';
/** What each thing the tables have a city make is here: first what its tiles make, then what its commerce goes to. */
export declare const yieldTypes: Record<
  string,
  new (value: number, provider: string) => Yield
>;
/** One yield of each thing in `amounts`, for `provider`. */
export declare const yieldsOf: (
  amounts: object | undefined,
  provider: string
) => Yield[];
