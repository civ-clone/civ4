import StrategyNote, {
  generateKey,
} from '@civ-clone/core-strategy/StrategyNote';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';

type NotesGame = Pick<Game, 'strategyNotes'>;

const keyFor = (player: Player): string =>
  generateKey('civ4-unit:wins-over-barbarians', player);

/** How many battles with barbarians `player` has won: the first few are made easy. */
export const winsOverBarbarians = (
  player: Player,
  { strategyNotes }: NotesGame
): number => strategyNotes.getByKey<number>(keyFor(player))?.value() ?? 0;

export const wonOverBarbarians = (player: Player, game: NotesGame): void =>
  game.strategyNotes.replace(
    new StrategyNote(keyFor(player), winsOverBarbarians(player, game) + 1)
  );
