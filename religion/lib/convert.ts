import { citiesWith, foundedAs } from './religions';
import { anarchyFor, hasCivic } from '../../civics/lib/civics';
import {
  anarchyForCities,
  beginAnarchy,
  resettle,
  turnsHeldTo,
} from '../../civics/lib/revolution';
import FoundedReligion from '@civ-clone/core-religion/FoundedReligion';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { defines } from '../../tables/defines';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { playerReligions } from '../PlayerReligion';
import { religionTable } from '../religionTable';

/** How many turns of Anarchy it takes `player` to change their state's religion. */
export const anarchyToConvert = (player: Player, game: Game): number =>
  anarchyForCities(player, defines.BASE_RELIGION_ANARCHY_LENGTH, game);

/** What `player`'s state could take up now: any religion that's in a city of theirs, or none again. */
export const religionsToAdopt = (
  player: Player,
  game: Game
): (FoundedReligion | null)[] => {
  const own = game.extension(playerReligions).getByPlayer(player),
    now = own?.religion() ?? null;

  if (
    isBarbarian(player) ||
    anarchyFor(player, game) > 0 ||
    (own?.settling() ?? 0) > 0 ||
    !hasCivic(player, ({ stateReligion }) => stateReligion, game)
  ) {
    return [];
  }

  return [
    ...religionTable
      .filter((known) => citiesWith(known, game, player) > 0)
      .map((known) => foundedAs(known, game)),
    null,
  ].filter((religion) => religion !== now);
};

/** Somebody else has `player`'s state take up `religion`, and hold to it: no Anarchy comes of it. */
export const forceReligion = (
  player: Player,
  religion: FoundedReligion,
  game: Game
): void => {
  game
    .extension(playerReligions)
    .forPlayer(player)
    .change(religion, turnsHeldTo(player, defines.MIN_CONVERSION_TURNS, game));
  resettle(player, game);
  game.engine.emit('player:religion-changed', player, religion, 0);
};

/** `player`'s state takes up `religion`, or none. Says whether it did. */
export const adoptReligion = (
  player: Player,
  religion: FoundedReligion | null,
  game: Game
): boolean => {
  if (!religionsToAdopt(player, game).includes(religion)) {
    return false;
  }

  const anarchy = anarchyToConvert(player, game);

  game
    .extension(playerReligions)
    .forPlayer(player)
    .change(
      religion,
      turnsHeldTo(player, defines.MIN_CONVERSION_TURNS, game) + anarchy
    );
  beginAnarchy(player, anarchy, game);
  resettle(player, game);
  game.engine.emit('player:religion-changed', player, religion, anarchy);

  return true;
};
