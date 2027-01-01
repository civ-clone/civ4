import {
  TreatyLevel,
  hasTreatyLevel,
} from '@civ-clone/base-diplomacy/lib/treatyLevel';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { areEnemies } from '../../diplomacy/lib/enemies';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import { unitEntry } from '../unitTable';

/** Whether nobody can tell whose `unit` is, so that nothing it does, or that's done to it, is war. */
export const hidesNationality = (unit: Unit): boolean =>
  unitEntry(unit)?.hiddenNationality === true;

/** Whether `unit` goes where it likes: spies, and ships that are let by or that nobody knows. */
const goesAnywhere = (unit: Unit): boolean => {
  const entry = unitEntry(unit);

  return (
    hidesNationality(unit) ||
    entry?.rivalTerritory === true ||
    entry?.invisible === true
  );
};

/** Whose land `tile` is, if `unit`'s player is at peace with them: to go there, unless it's let in, is to declare war. */
export const partnerOn = (
  unit: Unit,
  tile: Tile,
  { interactions }: Pick<Game, 'interactions'>
): Player | null => {
  const holder = holderOf(tile);

  return holder === null ||
    holder === unit.player() ||
    goesAnywhere(unit) ||
    !hasTreatyLevel(
      { interactionRegistry: interactions },
      unit.player(),
      holder,
      TreatyLevel.Peace
    )
    ? null
    : holder;
};

/** Whether `tile` is the land of somebody `player` is at war with. */
export const isEnemyLand = (
  tile: Tile,
  player: Player,
  { interactions }: Pick<Game, 'interactions'>
): boolean => {
  const holder = holderOf(tile);

  return holder !== null && areEnemies(player, holder, { interactions });
};
