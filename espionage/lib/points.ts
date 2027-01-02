import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { dossiers } from '../Dossier';
import { hasMet } from '../../diplomacy/lib/hasMet';
import { isAlive } from '../../culture/lib/cityCulture';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { spyNetworks } from '../SpyNetwork';

/** Those `player` could gather anything against: whoever they've met who's still about. */
export const rivalsOf = (player: Player, game: Game): Player[] =>
  game.players.filter(
    (other) =>
      other !== player &&
      !isBarbarian(other) &&
      isAlive(other, game) &&
      hasMet(player, other, game)
  );

/** What `player` has gathered against `on` and not yet spent. */
export const pointsAgainst = (
  player: Player,
  on: Player,
  game: Pick<Game, 'extension'>
): number => game.extension(dossiers).of(player, on)?.points() ?? 0;

/** All that `player` has ever made. */
export const pointsEver = (
  player: Player,
  game: Pick<Game, 'extension'>
): number => game.extension(spyNetworks).getByPlayer(player)?.ever() ?? 0;

/** Whether `player` is watching for `other`'s spies. */
export const isWatchingFor = (
  player: Player,
  other: Player,
  game: Pick<Game, 'extension' | 'turn'>
): boolean =>
  (game.extension(dossiers).of(player, other)?.watchedUntil() ?? 0) >
  game.turn.value();

/**
 * `total` shared out by `weights`, and what doesn't divide one at a time among those with the most, the first of them
 *  first. Alike for all where nobody has any.
 */
export const shareOut = (total: number, weights: number[]): number[] => {
  const sum = weights.reduce((all, weight) => all + weight, 0),
    most = Math.max(0, ...weights),
    top = weights.flatMap((weight, index) => (weight === most ? [index] : [])),
    shares = weights.map((weight) =>
      sum === 0 ? 0 : Math.floor((total * weight) / sum)
    ),
    left = total - shares.reduce((all, share) => all + share, 0);

  top.forEach((index, place): void => {
    shares[index] +=
      Math.floor(left / top.length) + (place < left % top.length ? 1 : 0);
  });

  return shares;
};

/** The most that one rival weighs beside the rest. */
export const MOST_WEIGHT = 99;

/** How much of what `player` makes is gathered against `on`, beside what each of the others weighs. */
export const weightOf = (
  player: Player,
  on: Player,
  game: Pick<Game, 'extension'>
): number => game.extension(dossiers).of(player, on)?.weight() ?? 0;

export const weigh = (
  player: Player,
  on: Player,
  weight: number,
  game: Pick<Game, 'extension'>
): void => {
  const whole = Math.min(MOST_WEIGHT, Math.max(0, Math.floor(weight)));

  if (Number.isFinite(whole) && whole !== weightOf(player, on, game)) {
    game.extension(dossiers).open(player, on).weigh(whole);
  }
};

/** `player` gathers `points` against `on`. */
export const gather = (
  player: Player,
  on: Player,
  points: number,
  game: Pick<Game, 'extension'>
): void => {
  game.extension(dossiers).open(player, on).gain(points);
  game.extension(spyNetworks).forPlayer(player).add(points);
};

/** What `player`'s cities made this turn is gathered against those they've met. With nobody to gather it against, it's lost. */
export const gatherAll = (player: Player, game: Game): void => {
  const points = game.extension(spyNetworks).getByPlayer(player)?.take() ?? 0;

  if (points === 0) {
    return;
  }

  const rivals = rivalsOf(player, game),
    weights = rivals.map((rival) => weightOf(player, rival, game)),
    shares = shareOut(points, weights);

  rivals.forEach((rival, index): void => {
    if (shares[index] > 0) {
      game.extension(dossiers).open(player, rival).gain(shares[index]);
    }
  });
  game.extension(spyNetworks).forPlayer(player).add(points);
};
