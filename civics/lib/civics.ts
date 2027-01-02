import { CivicEntry, civics } from '../../tables/civics';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { advanceOf } from '../../science/advanceTable';
import { forcedCivics } from '../../councils/lib/inForce';
import { playerCivics } from '../PlayerCivics';
import { workingFor } from '../../buildings/lib/buildings';

/** The kinds of civic, in the tables' order, which is also what each one's upkeep goes by. */
export const civicOptions: string[] = [
  ...new Set(civics.map(({ civicOptionType }) => civicOptionType)),
];

const byKey = new Map(civics.map((civic) => [civic.key, civic])),
  // What everybody begins with: the one of each kind that nobody has to learn.
  first = civicOptions.map(
    (option) =>
      civics.find(
        ({ civicOptionType, techPrereq }) =>
          civicOptionType === option && techPrereq === undefined
      )!
  );

export const civicCalled = (key: string): CivicEntry | null =>
  byKey.get(key) ?? null;

/** How `player` governs: a civic of each kind, in the kinds' order. */
export const civicsOf = (
  player: Player,
  game: Pick<Game, 'extension'>
): CivicEntry[] => {
  const chosen = game.extension(playerCivics).getByPlayer(player)?.civics();

  return chosen === undefined
    ? first
    : first.map(
        (begun) =>
          chosen
            .map((key) => byKey.get(key))
            .find(
              (civic) => civic?.civicOptionType === begun.civicOptionType
            ) ?? begun
      );
};

/** What each of `player`'s civics adds of something, by its name. */
export const fromCivics = (
  player: Player,
  amount: (civic: CivicEntry) => number | undefined,
  game: Pick<Game, 'extension'>
): [source: string, amount: number][] =>
  civicsOf(player, game)
    .map((civic): [string, number] => [civic.key, amount(civic) ?? 0])
    .filter(([, value]) => value !== 0);

/** All of that together. */
export const civicTotal = (
  player: Player,
  amount: (civic: CivicEntry) => number | undefined,
  game: Pick<Game, 'extension'>
): number =>
  fromCivics(player, amount, game).reduce(
    (total, [, value]) => total + value,
    0
  );

/** Whether any of `player`'s civics is as `says`. */
export const hasCivic = (
  player: Player,
  says: (civic: CivicEntry) => boolean | undefined,
  game: Pick<Game, 'extension'>
): boolean => civicsOf(player, game).some((civic) => says(civic) === true);

/** For how many turns yet there's Anarchy among `player`'s people. */
export const anarchyFor = (
  player: Player,
  game: Pick<Game, 'extension'>
): number => game.extension(playerCivics).getByPlayer(player)?.anarchy() ?? 0;

/**
 * Whether `player` knows how to govern by `civic`, or has a wonder that shows them. Where the United Nations has everybody
 *  govern by one, it's that and no other of its kind, whether or not they know how.
 */
export const mayChoose = (
  player: Player,
  { civicOptionType, key, techPrereq }: CivicEntry,
  game: Pick<
    Game,
    'cities' | 'cityImprovements' | 'extension' | 'playerResearch'
  >
): boolean => {
  const forced = forcedCivics(game).find(
    (each) => byKey.get(each)?.civicOptionType === civicOptionType
  );

  return forced === undefined
    ? knowsHow(player, { civicOptionType, techPrereq }, game)
    : forced === key;
};

const knowsHow = (
  player: Player,
  {
    civicOptionType,
    techPrereq,
  }: Pick<CivicEntry, 'civicOptionType' | 'techPrereq'>,
  game: Pick<Game, 'cities' | 'cityImprovements' | 'playerResearch'>
): boolean =>
  techPrereq === undefined ||
  game.playerResearch.getByPlayer(player).completed(advanceOf(techPrereq)) ||
  workingFor(player, game).some(
    ({ entry }) => entry.civicOption === civicOptionType
  );

/** What `player` governs by, with the first they may have of its kind in place of any they no longer may: they've lost the wonder that showed them how. */
export const stillChosen = (
  player: Player,
  game: Pick<
    Game,
    'cities' | 'cityImprovements' | 'extension' | 'playerResearch'
  >
): CivicEntry[] =>
  civicsOf(player, game).map((civic) =>
    mayChoose(player, civic, game)
      ? civic
      : civics.find(
          (other) =>
            other.civicOptionType === civic.civicOptionType &&
            mayChoose(player, other, game)
        )!
  );
