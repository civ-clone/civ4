import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { knownAdvance } from '../../science/advanceTable';
import { peopleOf } from '../../score/lib/score';
import { unitEntry } from '../../unit/unitTable';
import { workingFor } from '../../buildings/lib/buildings';

const sum = (values: (number | undefined)[]): number =>
  values.reduce<number>((total, value) => total + (value ?? 0), 0);

/** How strong `player` is thought to be: by their units, what they've built and learnt for war, and half their people. */
export const powerOf = (
  player: Player,
  game: Pick<
    Game,
    'cities' | 'cityGrowth' | 'cityImprovements' | 'playerResearch' | 'units'
  >
): number =>
  sum(
    game.units.getByPlayer(player).map((unit) => unitEntry(unit)?.powerRating)
  ) +
  sum(workingFor(player, game).map(({ entry }) => entry.powerRating)) +
  sum(
    game.playerResearch
      .getByPlayer(player)
      .complete()
      .map((advance) => knownAdvance(advance.sourceClass())?.entry.powerRating)
  ) +
  Math.floor(peopleOf(player, game) / 2);

export default powerOf;
