import { Air, Land } from '../Types';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { areEnemies } from '../../diplomacy/lib/enemies';
import { isSeenBy } from '@civ-clone/base-unit-seen/lib/seen';
import { landPartnerOn } from './territory';
import { unitEntry } from '../unitTable';

/** Whether `unit` is somebody who never fights, on land: a Missionary, say. Nobody minds them in their city. */
const isPeaceable = (unit: Unit): boolean =>
  unit instanceof Land &&
  !(unit instanceof Air) &&
  (unitEntry(unit)?.combat ?? 0) === 0 &&
  unitEntry(unit)?.invisible !== true;

/** Whether `unit` is a spy, whom nobody sees: they go where they like, and are in nobody's way. */
export const isUnseen = (unit: Unit): boolean =>
  unitEntry(unit)?.invisible === true;

/** Whether somebody else has a city on `tile`, or units that `unit`'s player can see: of any they can't, this would be telling. */
const isTaken = (
  unit: Unit,
  tile: Tile,
  { cities, rules, units }: Pick<Game, 'cities' | 'rules' | 'units'>
): boolean =>
  (cities.getByTile(tile)?.player() ?? unit.player()) !== unit.player() ||
  units
    .getByTile(tile)
    .some(
      (other) =>
        !other.destroyed() &&
        other.player() !== unit.player() &&
        isSeenBy(other, unit.player(), rules)
    );

/** Whether `unit` is staying in somebody else's city, or is a spy who isn't in one of their own: it's in nobody's way there, and holds it for nobody. */
export const isGuest = (
  unit: Unit,
  { cities }: Pick<Game, 'cities'>
): boolean => {
  const city = cities.getByTile(unit.tile());

  return (
    city?.player() !== unit.player() &&
    (isUnseen(unit) || (city !== null && isPeaceable(unit)))
  );
};

/** Whether whoever has the city `unit` is a guest in has opened their borders to it, at peace. */
export const isWelcome = (
  unit: Unit,
  game: Pick<Game, 'cities' | 'interactions' | 'rules' | 'units'>
): boolean => mayVisit(unit, unit.tile(), game);

/** Whether `unit` may go into the city on `to`, which is somebody else's: one they've opened their borders to, at peace. A spy may go in among anybody, on land. */
export const mayVisit = (
  unit: Unit,
  to: Tile,
  game: Pick<Game, 'cities' | 'interactions' | 'rules' | 'units'>
): boolean => {
  const city = game.cities.getByTile(to);

  if (isUnseen(unit)) {
    return (
      to.isLand() && city?.player() !== unit.player() && isTaken(unit, to, game)
    );
  }

  return (
    city !== null &&
    city.player() !== unit.player() &&
    isPeaceable(unit) &&
    !areEnemies(unit.player(), city.player(), game) &&
    landPartnerOn(unit, to, game) === null
  );
};
