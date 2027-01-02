import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { vassalages } from '../Vassalage';

type VassalGame = Pick<Game, 'extension'>;

/** Whoever `player` serves, if anybody. */
export const masterOf = (player: Player, game: VassalGame): Player | null =>
  game.extension(vassalages).getByVassal(player)?.master() ?? null;

/** Everybody who serves `player`. */
export const vassalsOf = (player: Player, game: VassalGame): Player[] =>
  game
    .extension(vassalages)
    .getByMaster(player)
    .map((vassalage) => vassalage.vassal());

export const isVassal = (player: Player, game: VassalGame): boolean =>
  masterOf(player, game) !== null;

/** Whether `player` serves somebody of their own accord, and so thinks the world of them. */
export const servesGladly = (
  player: Player,
  master: Player,
  game: VassalGame
): boolean => {
  const vassalage = game.extension(vassalages).getByVassal(player);

  return vassalage?.master() === master && !vassalage.surrendered();
};

/** Everybody who goes to war when `player` does: whoever's at the head of it, first, and all who serve them. */
export const sideOf = (player: Player, game: VassalGame): Player[] => {
  const head = masterOf(player, game) ?? player;

  return [head, ...vassalsOf(head, game)];
};

/** Whether one of them serves the other, or both the same. */
export const areOneSide = (
  player: Player,
  other: Player,
  game: VassalGame
): boolean => player !== other && sideOf(player, game).includes(other);

/** What counts as `player`'s of `amount`, which each has so much of: half of a vassal's own is their master's. */
export const sharedWithMaster = (
  player: Player,
  amount: (of: Player) => number,
  game: VassalGame
): number =>
  isVassal(player, game)
    ? Math.floor(amount(player) / 2)
    : vassalsOf(player, game).reduce(
        (total, vassal) => total + Math.floor(amount(vassal) / 2),
        amount(player)
      );
