import {
  foundedAs,
  religionsIn,
  stateReligionOf,
} from '../../religion/lib/religions';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import { Gold } from '../../city/Yields';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import { UnitEntry } from '../../tables/units';
import { RESERVE, RESERVE_PER_CITY } from '../Rules/Player/ruling';
import { branchGain } from './branches';
import { corporationCalled } from '../../corporations/corporationTable';
import { inflationFor } from '../../treasury/lib/costs';
import { haveOpenBorders } from '../../diplomacy/lib/borders';
import { isLetIn, mayOpenIn } from '../../corporations/lib/corporations';
import { mayTakeHold } from '../../religion/lib/spread';
import { openingCost } from '../../corporations/lib/executives';
import { religionCalled } from '../../religion/religionTable';

/** What going on a mission at all is worth, beside what a building does: a religion's, say, for how people feel and what they make of it. */
const A_MISSION = 5;

/** And a branch, whatever it brings in, as only those who have one can send anybody to open more. */
const A_BRANCH = 10;

/** Whether whoever `entry` is of is a Missionary or an Executive: somebody with something to take to cities. */
export const isEnvoy = ({
  corporationSpreads,
  religionSpreads,
}: UnitEntry): boolean =>
  corporationSpreads !== undefined || religionSpreads !== undefined;

/** Whether `player` would have the religion called `key` in `city`: their state's anywhere, or any where there's none of theirs. */
const wantsReligion = (
  player: Player,
  key: string,
  city: City,
  game: Game
): boolean => {
  const known = religionCalled(key),
    there = religionsIn(city, game);

  return (
    foundedAs(known, game) !== null &&
    !there.includes(known) &&
    (stateReligionOf(player, game) === known
      ? city.player() === player || mayTakeHold(city, known, game)
      : city.player() === player && there.length === 0)
  );
};

/** How many turns a branch may take to bring in what it'd cost to open, but for how much dearer everything has become. */
const PAYS_IN = 40;

/** Whether `player` would have the corporation called `key` in `city`, and can pay for it out of what they don't keep back. */
const wantsBranch = (
  player: Player,
  key: string,
  city: City,
  game: Game
): boolean => {
  const corporation = corporationCalled(key),
    cost = openingCost(player, city, corporation, game),
    kept = RESERVE + RESERVE_PER_CITY * game.cities.getByPlayer(player).length;

  return (
    isLetIn(player, corporation, game) &&
    mayOpenIn(city, corporation, game) &&
    branchGain(player, city, corporation, game) *
      PAYS_IN *
      (100 + inflationFor(player, game)) >=
      cost * 100 &&
    cost + kept <=
      game.playerTreasuries.getByPlayerAndType(player, Gold).value()
  );
};

/** The cities `player` would send such as `entry` to from `from`, by land: their own first, and the nearest of each. */
export const missionsFrom = (
  from: Tile,
  player: Player,
  { corporationSpreads = {}, religionSpreads = {} }: UnitEntry,
  game: Game
): City[] => {
  const land = game.landMasses.getByTile(from),
    isAbroad = (city: City): number => (city.player() === player ? 0 : 1);

  return game.cities
    .filter(
      (city) =>
        !city.destroyed() &&
        game.landMasses.getByTile(city.tile()) === land &&
        (city.player() === player ||
          haveOpenBorders(player, city.player(), game)) &&
        (Object.keys(religionSpreads).some((key) =>
          wantsReligion(player, key, city, game)
        ) ||
          Object.keys(corporationSpreads).some((key) =>
            wantsBranch(player, key, city, game)
          ))
    )
    .sort(
      (city, other) =>
        isAbroad(city) - isAbroad(other) ||
        city.tile().distanceFrom(from) - other.tile().distanceFrom(from)
    );
};

/** How keen `player` is on sending such as `entry`, for `missions` they could go on: what a religion is worth, or the best branch. Ours. */
export const missionWorth = (
  player: Player,
  { corporationSpreads = {} }: UnitEntry,
  missions: City[],
  game: Game
): number =>
  Object.keys(corporationSpreads).reduce((_, key) => {
    const corporation = corporationCalled(key);

    return (
      A_BRANCH +
      Math.max(
        0,
        ...missions.map((city) => branchGain(player, city, corporation, game))
      )
    );
  }, A_MISSION);

export default missionsFrom;
