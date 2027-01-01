import { Gold, Research } from '../../../city/Yields';
import City from '@civ-clone/core-city/City';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Priority from '@civ-clone/core-rule/Priority';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Yield from '@civ-clone/core-yield/Yield';
import { defines } from '../../../tables/defines';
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

/** Before the cities grow and build, and after what research costs is worked out (`civ4-science`'s own turn start). */
export const getRules = ({
  cities,
  playerResearch,
  playerTreasuries,
}: Pick<
  Game,
  'cities' | 'playerResearch' | 'playerTreasuries'
>): TurnStart[] => [
  new TurnStart(
    'civ4-treasury:player/turn-start/collect',
    new Priority(950),
    new Effect((player: Player): void => {
      const [gold, research] = totalsOf(
        cities.getByPlayer(player),
        Gold,
        Research
      );

      playerTreasuries
        .getByPlayerAndType(player, Gold)
        .add(new Gold(gold, City.name));
      playerResearch
        .getByPlayer(player)
        .add(new Research(defines.BASE_RESEARCH_RATE + research, City.name));
    })
  ),
];

export default getRules;
