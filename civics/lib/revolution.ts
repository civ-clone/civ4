import { anarchyFor, civicCalled, civicsOf, mayChoose } from './civics';
import { CivicEntry, civics } from '../../tables/civics';
import PlayerCivics, { playerCivics } from '../PlayerCivics';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import { currentWorld } from '../../world/lib/currentWorld';
import { defines } from '../../tables/defines';
import { eras } from '../../tables/eras';
import { forgetYields } from '../../world/lib/forgetYields';
import { settle } from '../../happiness/lib/settle';
import { speeds } from '../../tables/speeds';
import { traitsOf } from '../../civilizations/lib/traits';
import { workingFor } from '../../buildings/lib/buildings';
import worldSizeOf from '../../world/lib/worldSize';

const speed = speeds.find(({ key }) => key === 'Normal')!,
  // Every game begins in the first, until a game can begin later.
  [{ anarchyPercent: startPercent }] = eras;

/** What `player`'s civics would be with each of `keys` in the place of the one of its kind. */
const withChanges = (
  player: Player,
  keys: string[],
  game: Pick<Game, 'extension'>
): CivicEntry[] =>
  civicsOf(player, game).map(
    (civic) =>
      keys
        .map(civicCalled)
        .find((other) => other?.civicOptionType === civic.civicOptionType) ??
      civic
  );

/** By how many percent Anarchy is longer than it'd be: a wonder can do away with it. */
const anarchyModifier = (player: Player, game: Game): number =>
  workingFor(player, game).reduce(
    (total, { entry }) => total + (entry.anarchyModifier ?? 0),
    100
  );

/** How many turns of Anarchy it takes `player` to change `changed` of their civics. */
const anarchyOf = (
  player: Player,
  changed: CivicEntry[],
  game: Game
): number => {
  const longest = Math.min(
    defines.MAX_ANARCHY_TURNS,
    // Below nothing in the tables is for a trait that has no say in it, and left out is none at all.
    ...traitsOf(player)
      .map(({ maxAnarchy }) => maxAnarchy ?? 0)
      .filter((turns) => turns >= 0)
  );

  if (longest === 0 || changed.length === 0) {
    return 0;
  }

  const turns = Math.floor(
    ((changed.reduce((total, civic) => total + civic.anarchyLength, 0) +
      defines.BASE_CIVIC_ANARCHY_LENGTH +
      Math.floor(
        (game.cities.getByPlayer(player).length *
          worldSizeOf(game.landMasses).numCitiesAnarchyPercent) /
          100
      )) *
      Math.max(0, anarchyModifier(player, game))) /
      100
  );

  return turns === 0
    ? 0
    : Math.min(
        longest,
        Math.max(
          1,
          Math.floor(
            (Math.floor((turns * speed.anarchyPercent) / 100) * startPercent) /
              100
          )
        )
      );
};

/** How many turns of Anarchy there'd be if `player` took up each of `keys`. */
export const anarchyToAdopt = (
  player: Player,
  keys: string[],
  game: Game
): number => {
  const now = civicsOf(player, game);

  return anarchyOf(
    player,
    withChanges(player, keys, game).filter((civic) => !now.includes(civic)),
    game
  );
};

/** What `player` could take up now that they don't have: nothing during Anarchy, nor for a while after they last did. */
export const civicsToAdopt = (player: Player, game: Game): CivicEntry[] => {
  if (
    anarchyFor(player, game) > 0 ||
    (game.extension(playerCivics).getByPlayer(player)?.settling() ?? 0) > 0
  ) {
    return [];
  }

  const now = civicsOf(player, game);

  return civics.filter(
    (civic) => !now.includes(civic) && mayChoose(player, civic, game)
  );
};

/** What `player`'s people do and their tiles make goes by their civics, so it's all worked out again. */
export const resettle = (player: Player, game: Game): void => {
  forgetYields(
    game,
    ...((currentWorld(game.landMasses)?.entries() ?? []) as Tile[])
  );
  game.cities.getByPlayer(player).forEach((city) => settle(city, game));
};

/**
 * `player` takes up each of `keys`, in the place of what they have of its kind: one revolution, however many they change.
 *  They have them at once, though there's nothing to be had of them while there's Anarchy. Says whether anything changed.
 */
export const adoptCivics = (
  player: Player,
  keys: string[],
  game: Game
): boolean => {
  const offered = civicsToAdopt(player, game),
    chosen = [...new Set(keys)].map(civicCalled),
    options = new Set(chosen.map((civic) => civic?.civicOptionType));

  // One of each kind, and each of them one they may have.
  if (
    chosen.length === 0 ||
    options.size < chosen.length ||
    !chosen.every((civic) => civic !== null && offered.includes(civic))
  ) {
    return false;
  }

  const anarchy = anarchyToAdopt(player, keys, game),
    settling =
      Math.max(
        1,
        Math.floor(
          (anarchyModifier(player, game) * defines.MIN_REVOLUTION_TURNS) / 100
        )
      ) + anarchy,
    next = withChanges(player, keys, game).map(({ key }) => key),
    registry = game.extension(playerCivics),
    existing = registry.getByPlayer(player),
    own = existing ?? new PlayerCivics(player, next);

  if (existing === null) {
    registry.register(own);
  }

  own.change(next, anarchy, settling);
  resettle(player, game);
  game.engine.emit('player:civics-changed', player, keys, anarchy);

  return true;
};
