import City from '@civ-clone/core-city/City';
import Yield from '@civ-clone/core-yield/Yield';
import { reduceYields } from '@civ-clone/core-yield/lib/reduceYields';

/** What `cities` make of each of `YieldTypes` between them: the hundredths are added up, and only what's left at the end is lost. */
export const totalsOf = (
  cities: City[],
  ...YieldTypes: (typeof Yield)[]
): number[] =>
  cities
    .map((city) => reduceYields(city.yields(), ...YieldTypes))
    .reduce(
      (totals, made) =>
        totals.map((total, index) => total + Math.round(made[index] * 100)),
      YieldTypes.map(() => 0)
    )
    .map((hundredths) => Math.floor(hundredths / 100));

export default totalsOf;
