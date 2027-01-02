import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { knownAdvance } from '../../science/advanceTable';
import { landOf, peopleOf } from '../../score/lib/score';
import { unitEntry } from '../../unit/unitTable';
import { workingFor } from '../../buildings/lib/buildings';

const sum = (values: (number | undefined)[]): number =>
  values.reduce<number>((total, value) => total + (value ?? 0), 0);

type PowerGame = Pick<
  Game,
  'cities' | 'cityGrowth' | 'cityImprovements' | 'playerResearch' | 'units'
>;

/** What `player`'s units, buildings and advances come to, by what the tables have for each. */
const countedBy = (
  player: Player,
  what: 'asset' | 'powerRating',
  game: PowerGame
): number =>
  sum(game.units.getByPlayer(player).map((unit) => unitEntry(unit)?.[what])) +
  sum(workingFor(player, game).map(({ entry }) => entry[what])) +
  sum(
    game.playerResearch
      .getByPlayer(player)
      .complete()
      .map((advance) => knownAdvance(advance.sourceClass())?.entry[what])
  );

/** How strong `player` is thought to be: by their units, what they've built and learnt for war, and half their people. */
export const powerOf = (player: Player, game: PowerGame): number =>
  countedBy(player, 'powerRating', game) +
  Math.floor(peopleOf(player, game) / 2);

/** How well off `player` is thought to be: by all they have and know, two for each of their people, and their land. */
export const assetsOf = (player: Player, game: PowerGame): number =>
  countedBy(player, 'asset', game) +
  2 * peopleOf(player, game) +
  landOf(player, game);

export default powerOf;
