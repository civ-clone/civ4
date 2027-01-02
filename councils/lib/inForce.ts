import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { VoteEntry, votes } from '../../tables/votes';
import { resolutions } from '@civ-clone/base-council/Motion';

// What the councils have carried that still holds. Apart from the rest of them, as what a civic or a trade route is goes
//  by it, and who may vote goes by those.

const byKey = new Map(votes.map((vote) => [vote.key, vote]));

/** What the tables say of `kind` of motion. */
export const voteCalled = (kind: string): VoteEntry => {
  const vote = byKey.get(kind);

  if (vote === undefined) {
    throw new TypeError(`There is nothing to vote on called ${kind}.`);
  }

  return vote;
};

/** Whether what `vote` does goes on for as long as it isn't voted down, rather than being done once. */
export const isLasting = ({
  forceCivics,
  freeTrade,
  noNukes,
  tradeRoutes,
}: VoteEntry): boolean =>
  forceCivics !== undefined ||
  freeTrade === true ||
  noNukes === true ||
  tradeRoutes !== undefined;

type Extended = Pick<Game, 'extension'>;

const inForce = (game: Extended): VoteEntry[] =>
  game
    .extension(resolutions)
    .entries()
    .map((motion) => byKey.get(motion.kind()))
    .filter((vote): vote is VoteEntry => vote !== undefined);

export const isInForce = (kind: string, game: Extended): boolean =>
  inForce(game).some(({ key }) => key === kind);

/** The civics that everybody has to have. */
export const forcedCivics = (game: Extended): string[] =>
  inForce(game).flatMap(({ forceCivics }) => Object.keys(forceCivics ?? {}));

/** How many more cities each can trade with. */
export const routesForAll = (game: Extended): number =>
  inForce(game).reduce((total, { tradeRoutes = 0 }) => total + tradeRoutes, 0);

/** Whether everybody trades with everybody, their borders open or not. */
export const isTradeFree = (game: Extended): boolean =>
  inForce(game).some(({ freeTrade }) => freeTrade);

/** Whether nobody may make nuclear weapons. */
export const areNuclearWeaponsBanned = (game: Extended): boolean =>
  inForce(game).some(({ noNukes }) => noNukes);

/** Whether the council called `name` has had `player` win: it's the last thing it decides. */
export const isChosenToWin = (
  player: Player,
  name: string,
  game: Extended
): boolean =>
  game
    .extension(resolutions)
    .some(
      (motion) =>
        motion.council() === name &&
        byKey.get(motion.kind())?.victory === true &&
        motion.player() === player
    );
