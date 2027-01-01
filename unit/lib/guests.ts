import { Air, Land } from '../Types';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { areEnemies } from '../../diplomacy/lib/enemies';
import { landPartnerOn } from './territory';
import { unitEntry } from '../unitTable';

/** Whether `unit` is somebody who never fights, on land: a Missionary, say. Nobody minds them in their city. */
const isPeaceable = (unit: Unit): boolean =>
  unit instanceof Land &&
  !(unit instanceof Air) &&
  (unitEntry(unit)?.combat ?? 0) === 0 &&
  unitEntry(unit)?.invisible !== true;

/** Whether `unit` is staying in somebody else's city: it's in nobody's way there, and holds it for nobody. */
export const isGuest = (
  unit: Unit,
  { cities }: Pick<Game, 'cities'>
): boolean => {
  const city = cities.getByTile(unit.tile());

  return city !== null && city.player() !== unit.player() && isPeaceable(unit);
};

/** Whether whoever has the city `unit` is a guest in has opened their borders to it, at peace. */
export const isWelcome = (
  unit: Unit,
  game: Pick<Game, 'cities' | 'interactions' | 'rules'>
): boolean => mayVisit(unit, unit.tile(), game);

/** Whether `unit` may go into the city on `to`, which is somebody else's: one they've opened their borders to, at peace. */
export const mayVisit = (
  unit: Unit,
  to: Tile,
  game: Pick<Game, 'cities' | 'interactions' | 'rules'>
): boolean => {
  const city = game.cities.getByTile(to);

  return (
    city !== null &&
    city.player() !== unit.player() &&
    isPeaceable(unit) &&
    !areEnemies(unit.player(), city.player(), game) &&
    landPartnerOn(unit, to, game) === null
  );
};
