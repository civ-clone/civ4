import mayEnterLand from '@civ-clone/base-diplomacy/lib/mayEnterLand';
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

/** Whether `unit` goes where it likes: spies, and ships that are let by. */
export const goesAnywhere = (unit: Unit): boolean => {
  const entry = unitEntry(unit);

  return entry?.rivalTerritory === true || entry?.invisible === true;
};

/** Whose land `tile` is, if `unit`'s player is at peace with them and they'd know it was there. To damage it is to declare war. */
export const peacefulHolder = (
  unit: Unit,
  tile: Tile,
  { interactions }: Pick<Game, 'interactions'>
): Player | null => {
  const holder = holderOf(tile);

  return holder === null ||
    holder === unit.player() ||
    hidesNationality(unit) ||
    !hasTreatyLevel(
      { interactionRegistry: interactions },
      unit.player(),
      holder,
      TreatyLevel.Peace
    )
    ? null
    : holder;
};

/** The same, but nobody for those who go where they like: to go there, unless it's let in, is to declare war. */
export const partnerOn = (
  unit: Unit,
  tile: Tile,
  game: Pick<Game, 'interactions'>
): Player | null =>
  goesAnywhere(unit) ? null : peacefulHolder(unit, tile, game);

/** The same again, but nobody where they've let `unit` in. */
export const landPartnerOn = (
  unit: Unit,
  tile: Tile,
  game: Pick<Game, 'interactions' | 'rules'>
): Player | null => {
  const partner = partnerOn(unit, tile, game);

  return partner !== null &&
    mayEnterLand({ ruleRegistry: game.rules }, unit, tile, partner)
    ? null
    : partner;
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
