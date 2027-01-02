import { isVassal } from '../../vassals/lib/vassals';
import { endWar, goToWar, mayDeclareWar } from '../../diplomacy/lib/wars';
import { haveOpenBorders, knowsOpenBorders } from '../../diplomacy/lib/borders';
import { isLasting, voteCalled } from './inForce';
import { sharedBy, stopTrading } from '../../diplomacy/lib/stopTrading';
import { Chamber } from './chamber';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Motion, { About, resolutions } from '@civ-clone/base-council/Motion';
import Player from '@civ-clone/core-player/Player';
import { VoteEntry, votes } from '../../tables/votes';
import { areEnemies } from '../../diplomacy/lib/enemies';
import { civilizations } from '@civ-clone/base-game-end/lib/civilizations';
import { hasMet } from '../../diplomacy/lib/hasMet';
import { cultureOnTiles } from '../../culture/CultureOnTile';
import Tile from '@civ-clone/core-world/Tile';
import { openBordersBetween } from '../../diplomacy/Rules/Player/openBorders';

/** Not a motion, but whoever heads a council being asked for one. */
export const PROPOSE = 'Propose';

/** What's voted on in `council`, by the tables, that there is anything to come of yet. */
const votesIn = (council: string): VoteEntry[] =>
  votes.filter(
    ({ defensivePact, diploVotes }) =>
      diploVotes[council] !== undefined && !defensivePact
  );

/** What chooses who heads `council`. */
export const electionOf = (council: string): VoteEntry =>
  votesIn(council).find(({ secretaryGeneral }) => secretaryGeneral)!;

/** Whether `vote` is for somebody, rather than for or against something. */
export const isForSomebody = ({
  secretaryGeneral,
  victory,
}: VoteEntry): boolean => secretaryGeneral === true || victory === true;

const atWar = (player: Player, other: Player, game: Game): boolean =>
  player !== other &&
  hasMet(player, other, game) &&
  areEnemies(player, other, game);

/** Whether everybody who'd have a vote on `motion` could do what it asks of them. */
export const canBeDone = (
  motion: Motion,
  { members, needed, votesOf }: Chamber,
  game: Game
): boolean => {
  const vote = voteCalled(motion.kind()),
    about = motion.player(),
    city = motion.city(),
    everybody = civilizations(game.players.entries(), game.rules),
    others = members.filter((player) => player !== about);

  if (
    [about, motion.other()].some(
      (player) => player !== null && !everybody.includes(player)
    ) ||
    (about !== null && !others.every((player) => hasMet(player, about, game)))
  ) {
    return false;
  }

  if (vote.victory) {
    // Nobody wins by their own votes alone, nor where somebody has none.
    return (
      everybody.every((player) => members.includes(player)) &&
      members.every((player) => votesOf(player, vote) < needed(vote))
    );
  }

  if (vote.openBorders) {
    return members.every((player) =>
      members.every(
        (other) =>
          other === player ||
          (!areEnemies(player, other, game) &&
            [player, other].some((each) => knowsOpenBorders(each, game)))
      )
    );
  }

  if (vote.forceWar) {
    return others.every(
      (player) =>
        areEnemies(player, about!, game) ||
        isVassal(player, game) ||
        mayDeclareWar(player, about!, game)
    );
  }

  return (
    !vote.assignCity ||
    (city !== null && !city.destroyed() && city.player() === about)
  );
};

/** Whether `motion` may be put to the council that `chamber` is of. */
export const mayBePut = (
  motion: Motion,
  chamber: Chamber,
  game: Game
): boolean => {
  const { full, members } = chamber,
    vote = voteCalled(motion.kind()),
    about = motion.player()!,
    other = motion.other()!,
    isRight = (): boolean => {
      if (vote.openBorders) {
        return full.some((player) =>
          full.some(
            (each) => each !== player && !haveOpenBorders(player, each, game)
          )
        );
      }

      if (vote.forcePeace) {
        return (
          full.includes(about) &&
          !isVassal(about, game) &&
          members.some(
            (player) => atWar(player, about, game) && !isVassal(player, game)
          )
        );
      }

      // Only against somebody with no say in it, or who has lost it.
      if (vote.forceNoTrade) {
        return (
          !full.includes(about) &&
          full.some((player) => sharedBy(player, about, game).length > 0)
        );
      }

      if (vote.forceWar) {
        return (
          !full.includes(about) &&
          full.some((player) => !atWar(player, about, game)) &&
          // Somebody who has nothing to do with it is left alone, unless they're fighting those who do.
          (members.includes(about) ||
            full.some((player) => atWar(player, about, game)))
        );
      }

      return (
        !vote.assignCity ||
        (!full.includes(about) &&
          members.includes(about) &&
          full.includes(other) &&
          !areEnemies(about, other, game))
      );
    };

  return (
    members.length >= vote.minVoters &&
    isRight() &&
    canBeDone(motion, chamber, game)
  );
};

/** Whose culture is most felt on `tile`, however far off their cities are. */
const mostFeltAt = (tile: Tile, game: Pick<Game, 'extension'>): Player | null =>
  game
    .extension(cultureOnTiles)
    .getByTile(tile)
    .reduce<[Player | null, number]>(
      (most, entry) =>
        entry.value() > most[1] ? [entry.player(), entry.value()] : most,
      [null, 0]
    )[0];

/** Everything that whoever heads the council could put to it now. */
export const motionsFor = (chamber: Chamber, game: Game): Motion[] => {
  const name = chamber.council.name(),
    everybody = civilizations(game.players.entries(), game.rules),
    abouts = (vote: VoteEntry): About[] =>
      vote.forcePeace || vote.forceNoTrade || vote.forceWar
        ? everybody.map((player) => ({ player }))
        : vote.assignCity
        ? everybody.flatMap((player) =>
            game.cities
              .getByPlayer(player)
              .filter((city: City) => !city.destroyed())
              .map((city: City) => ({
                city,
                other: mostFeltAt(city.tile(), game),
                player,
              }))
              .filter(
                ({ other }) =>
                  other !== null &&
                  other !== player &&
                  everybody.includes(other)
              )
          )
        : [{}];

  return votesIn(name)
    .filter(({ secretaryGeneral }) => !secretaryGeneral)
    .flatMap((vote) =>
      abouts(vote).map(
        (about) => new Motion(name, vote.key, game.turn.value(), about)
      )
    )
    .filter((motion) => mayBePut(motion, chamber, game));
};

/** Whether `player` can have none of `motion` even if it's carried, which keeps it from being: it asks something of them. */
export const mayDefy = (
  player: Player,
  motion: Motion,
  { council, members }: Chamber,
  game: Game
): boolean => {
  const vote = voteCalled(motion.kind()),
    about = motion.player();

  if (council.head() === player || isForSomebody(vote)) {
    return false;
  }

  // It isn't theirs to say whom they fight.
  if ((vote.forceWar || vote.forcePeace) && isVassal(player, game)) {
    return false;
  }

  if (vote.openBorders) {
    return members.some(
      (other) => other !== player && !haveOpenBorders(player, other, game)
    );
  }

  if (vote.forceWar) {
    return about !== player && !areEnemies(player, about!, game);
  }

  if (vote.forcePeace) {
    return about === player || atWar(player, about!, game);
  }

  return !vote.assignCity || about === player;
};

/** Does what `motion`, which has been carried, says. */
export const carryOut = (
  motion: Motion,
  { members }: Chamber,
  game: Game
): void => {
  const vote = voteCalled(motion.kind()),
    about = motion.player(),
    others = members.filter((player) => player !== about);

  if (isLasting(vote) || vote.victory) {
    repeal(motion.kind(), game);
    game.extension(resolutions).register(motion);
  } else if (vote.openBorders) {
    members.forEach((player, index) =>
      members
        .slice(index + 1)
        .filter((other) => !haveOpenBorders(player, other, game))
        .forEach((other) => openBordersBetween(player, other, game))
    );
  } else if (vote.forcePeace) {
    others
      // Whoever serves somebody is at peace once they are.
      .filter(
        (player) => atWar(player, about!, game) && !isVassal(player, game)
      )
      .forEach((player) => endWar(player, about!, game));
  } else if (vote.forceNoTrade) {
    others
      .filter((player) => sharedBy(player, about!, game).length > 0)
      .forEach((player) => stopTrading(player, about!, game));
  } else if (vote.forceWar) {
    others.forEach((player) => goToWar(player, about!, game));
  } else if (vote.assignCity) {
    motion.city()!.transfer(motion.other()!);
  }
};

/** What `kind` of motion did no longer holds. */
export const repeal = (kind: string, game: Pick<Game, 'extension'>): void => {
  const held = game.extension(resolutions);

  held.unregister(...held.filter((motion) => motion.kind() === kind));
};
