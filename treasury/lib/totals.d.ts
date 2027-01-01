import City from '@civ-clone/core-city/City';
import Yield from '@civ-clone/core-yield/Yield';
/** What `cities` make of each of `YieldTypes` between them: the hundredths are added up, and only what's left at the end is lost. */
export declare const totalsOf: (
  cities: City[],
  ...YieldTypes: (typeof Yield)[]
) => number[];
export default totalsOf;
