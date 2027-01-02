import { corporationCalled, isRival } from '../corporationTable';
import City from '@civ-clone/core-city/City';
import { CorporationEntry } from '../../tables/corporations';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { amountsIn } from '../../network/lib/resources';
import { foundedCorporations } from '../FoundedCorporation';
import { hasCivic } from '../../civics/lib/civics';
import { settle } from '../../happiness/lib/settle';
import { worldSizeOf } from '../../world/lib/worldSize';

type Extended = Pick<Game, 'extension'>;

/** The corporations with a branch in `city`, whether they do anything there or not. */
export const corporationsIn = (
  city: City,
  game: Extended
): CorporationEntry[] =>
  game
    .extension(foundedCorporations)
    .inCity(city)
    .map((founded) => corporationCalled(founded.name()));

/** Whether `player` has the city `corporation` is run from. */
export const isRunBy = (
  player: Player,
  { key }: CorporationEntry,
  game: Extended
): boolean =>
  game.extension(foundedCorporations).called(key)?.headquarters()?.player() ===
  player;

/** Whether `player` lets `corporation` do business in their cities: some civics have none, or only the player's own. */
export const isLetIn = (
  player: Player,
  corporation: CorporationEntry,
  game: Extended
): boolean =>
  !hasCivic(player, ({ noCorporations }) => noCorporations, game) &&
  (isRunBy(player, corporation, game) ||
    !hasCivic(
      player,
      ({ noForeignCorporations }) => noForeignCorporations,
      game
    ));

/** How many of what `corporation` uses `city` has, counting each of a kind. */
export const suppliesIn = (
  city: City,
  { prereqBonuses }: CorporationEntry,
  game: Game
): number => {
  const amountOf = amountsIn(city, game);

  return prereqBonuses.reduce((total, key) => total + amountOf(key), 0);
};

/** Whether `corporation` has a branch in `city` that does something: it's let in, and has something to work with. */
export const isActiveIn = (
  city: City,
  corporation: CorporationEntry,
  game: Game
): boolean =>
  (game.extension(foundedCorporations).called(corporation.key)?.has(city) ??
    false) &&
  isLetIn(city.player(), corporation, game) &&
  suppliesIn(city, corporation, game) > 0;

/** In how many cities anywhere `corporation` has a branch that whoever's city it is lets it have. */
export const branchesOf = (corporation: CorporationEntry, game: Game): number =>
  (
    game.extension(foundedCorporations).called(corporation.key)?.cities() ?? []
  ).filter((city) => isLetIn(city.player(), corporation, game)).length;

/** What `corporation` would make in `city` a turn, for what it'd have to work with there: more of it, in a smaller world. */
export const madeIn = (
  city: City,
  corporation: CorporationEntry,
  game: Game
): { [kind: string]: number } => {
  const amountOf = amountsIn(city, game),
    { corporationMaintenancePercent } = worldSizeOf(game.landMasses);

  return Object.fromEntries(
    Object.entries({
      ...corporation.yieldsProduced,
      ...corporation.commercesProduced,
    }).map(([kind, amount]) => [
      kind,
      // Each resource's is rounded down, and then all of it up.
      Math.ceil(
        corporation.prereqBonuses.reduce(
          (total, key) =>
            total +
            Math.floor(
              (amount * amountOf(key) * corporationMaintenancePercent) / 100
            ),
          0
        ) / 100
      ),
    ])
  );
};

/** Whether a corporation that `corporation` is a rival of is run from `city`, which has no room for it then. */
export const isRivalsSeat = (
  city: City,
  corporation: CorporationEntry,
  game: Extended
): boolean =>
  game
    .extension(foundedCorporations)
    .some(
      (other) =>
        other.headquarters() === city &&
        isRival(corporation, corporationCalled(other.name()))
    );

/** Whether `corporation` could open a branch in `city`: not beside one it's a rival of that's run from there. */
export const mayOpenIn = (
  city: City,
  corporation: CorporationEntry,
  game: Game
): boolean =>
  !city.destroyed() &&
  !corporationsIn(city, game).includes(corporation) &&
  isLetIn(city.player(), corporation, game) &&
  !isRivalsSeat(city, corporation, game) &&
  suppliesIn(city, corporation, game) > 0;

/** `corporation`, which has been founded, opens a branch in `city`, and any that it's a rival of closes theirs. */
export const openIn = (
  city: City,
  corporation: CorporationEntry,
  game: Game
): void => {
  const all = game.extension(foundedCorporations),
    founded = all.called(corporation.key);

  if (founded === null || founded.has(city)) {
    return;
  }

  const closed = all
    .inCity(city)
    .filter((other) => isRival(corporation, corporationCalled(other.name())));

  closed.forEach((other): void => other.close(city));
  founded.open(city);
  settle(city, game);
  game.engine.emit('corporation:spread', city, founded, closed);
};

export default corporationsIn;
