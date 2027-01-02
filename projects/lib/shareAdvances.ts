import Advance from '@civ-clone/core-science/Advance';
import { Game } from '@civ-clone/core-game';
import { Internet } from '../Projects';
import Player from '@civ-clone/core-player/Player';
import { civilizations } from '@civ-clone/base-game-end/lib/civilizations';
import { hasMet } from '../../diplomacy/lib/hasMet';
import { knownProject } from '../projectTable';
import { projectsDone } from '../ProjectRegistry';

type ShareGame = Pick<
  Game,
  | 'advances'
  | 'extension'
  | 'interactions'
  | 'playerResearch'
  | 'players'
  | 'rules'
>;

/** How many others have to know something. */
const HOLDERS = knownProject(Internet)!.entry.techShare!;

/** Whether `player` has yet to learn what enough others they've met know. */
const isBehind = (
  player: Player,
  AdvanceType: typeof Advance,
  game: ShareGame
): boolean => {
  const knows = (by: Player): boolean =>
    game.playerResearch.getByPlayer(by).completed(AdvanceType);

  return (
    !knows(player) &&
    civilizations(game.players.entries(), game.rules).filter(
      (other) => other !== player && knows(other) && hasMet(player, other, game)
    ).length >= HOLDERS
  );
};

/** What the Internet would bring `player` now. */
export const wouldLearn = (
  player: Player,
  game: ShareGame
): (typeof Advance)[] =>
  game.advances
    .entries()
    .filter((AdvanceType) => isBehind(player, AdvanceType, game));

/** Gives whoever has the Internet what enough others they've met know. */
export const shareAdvance = (
  AdvanceType: typeof Advance,
  game: ShareGame
): void =>
  game
    .extension(projectsDone)
    .filter((project) => project instanceof Internet)
    .map((project) => project.player())
    .filter(
      (player) =>
        civilizations(game.players.entries(), game.rules).includes(player) &&
        isBehind(player, AdvanceType, game)
    )
    .forEach((player) =>
      game.playerResearch.getByPlayer(player).addAdvance(AdvanceType)
    );

/** The same of all there is to know, for as long as anybody has it. */
export const shareEverything = (game: ShareGame): void => {
  if (game.extension(projectsDone).count(Internet) === 0) {
    return;
  }

  game.advances
    .entries()
    .forEach((AdvanceType) => shareAdvance(AdvanceType, game));
};
