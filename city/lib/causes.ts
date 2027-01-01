import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { advanceOf } from '../../science/advanceTable';
import { advances } from '../../tables/advances';

/** Something good for a city, or bad for it where it's below nothing, and by how much. */
export type Cause = [amount: number, source: string];

export const added = (causes: Cause[]): number =>
  causes.reduce((total, [amount]) => total + amount, 0);

/** What `player` has of `kind` in every city for what they've learnt, as often as they have: there's always more of the last. */
export const learnt = (
  player: Player,
  kind: 'happiness' | 'health',
  { playerResearch }: Pick<Game, 'playerResearch'>
): Cause[] => {
  const known = playerResearch.getByPlayer(player).complete();

  return advances
    .filter((entry) => entry[kind] !== undefined)
    .map((entry): Cause => {
      const AdvanceType = advanceOf(entry.key);

      return [
        entry[kind]! *
          known.filter((advance) => advance instanceof AdvanceType).length,
        entry.key,
      ];
    });
};
