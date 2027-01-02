import { masterOf } from '../../vassals/lib/vassals';
import {
  WAR_SUCCESS,
  attitudeLevel,
  attitudeLevels,
  attitudeOf,
} from '../../diplomacy/lib/attitude';
import { Choice } from '@civ-clone/base-council/Ballot';
import { atWarWith, peaceWorth, planFor } from '../../diplomacy/lib/wars';
import { civicCalled, civicsOf, mayChoose } from '../../civics/lib/civics';
import { isForSomebody, mayDefy } from './kinds';
import { Chamber } from './chamber';
import { CivicEntry, civics } from '../../tables/civics';
import { Game } from '@civ-clone/core-game';
import { LeaderEntry } from '../../tables/leaders';
import Motion from '@civ-clone/base-council/Motion';
import Player from '@civ-clone/core-player/Player';
import { areEnemies } from '../../diplomacy/lib/enemies';
import { blastOf, defenceOf } from '../../nuclear/lib/weapons';
import { civicWorth, standingOf } from '../../computer-player/lib/civicWorth';
import { civilizations } from '@civ-clone/base-game-end/lib/civilizations';
import { haveOpenBorders } from '../../diplomacy/lib/borders';
import { isHuman } from '@civ-clone/base-difficulty/lib/isHuman';
import { landOf } from '../../score/lib/score';
import { refusesFor } from '../../diplomacy/lib/trading';
import { remembered } from '@civ-clone/base-attitude';
import { routesIn } from '../../trade/lib/routes';
import { sharedBy } from '../../diplomacy/lib/stopTrading';
import { temperOf } from '../../diplomacy/lib/leaders';
import { voteCalled } from './inForce';
import { wouldOpenBorders } from '../../diplomacy/Rules/Player/openBorders';

// How a computer player votes, as Beyond the Sword's do.

/** How much better a leader has to like somebody than this to have them win the game, or head a council. */
const LIKED_TO_WIN = 7,
  LIKED_TO_LEAD = 0;

/** How much more land than whoever asks somebody has before they'd sooner win the war than end it, in percent. */
const FAR_LARGER = 250;

/** What a computer player thinks of a motion, and whether it would have none of it. */
type Opinion = { defies?: boolean; favours: boolean };

const feels = (player: Player, other: Player, game: Game): number =>
  attitudeLevels.indexOf(attitudeLevel(player, other, game));

const CAUTIOUS = attitudeLevels.indexOf('Cautious');

/** Whether `player` likes `other` too well for what it does only to those it thinks no more of than the table says. */
const likesTooWell = (
  player: Player,
  other: Player,
  what:
    | 'declareWarThemRefuseAttitudeThreshold'
    | 'stopTradingThemRefuseAttitudeThreshold',
  game: Game
): boolean => {
  const most = temperOf(player)[what];

  return (
    most !== undefined &&
    feels(player, other, game) > attitudeLevels.indexOf(most as 'Cautious')
  );
};

const ofCivics = (
  player: Player,
  forced: CivicEntry[],
  game: Game
): Opinion => {
  const own = civicsOf(player, game),
    standing = standingOf(player, game),
    worth = (civic: CivicEntry): number =>
      civicWorth(player, civic, game, standing),
    // How much better the best of its kind they could have is, next to what it's worth itself: 0.2 for a fifth. Upkeep can
    //  make one worth less than nothing.
    better = Math.max(
      0,
      ...forced
        .filter((civic) => !own.includes(civic))
        .map((civic) => {
          const value = worth(civic),
            best = Math.max(
              value,
              ...civics
                .filter(
                  (other) =>
                    other.civicOptionType === civic.civicOptionType &&
                    mayChoose(player, other, game)
                )
                .map(worth)
            );

          return best === value ? 0 : (best - value) / Math.abs(value);
        })
    );

  return better <= 0.2
    ? { favours: true }
    : { defies: better > 0.4 + game.rng() * 1.2, favours: false };
};

const ofNuclearWeapons = (player: Player, game: Game): Opinion => {
  const everybody = civilizations(game.players.entries(), game.rules),
    weaponsOf = (each: Player) =>
      game.units.getByPlayer(each).filter((unit) => blastOf(unit) !== null),
    shieldOf = (each: Player): number => defenceOf([each], game),
    ours = weaponsOf(player).length,
    temper = temperOf(player),
    // Whoever's safe from them, and has them, has the most to lose.
    only =
      ours > 0 &&
      shieldOf(player) > 0 &&
      !everybody.some((other) => other !== player && shieldOf(other) > 0),
    threshold =
      (Math.floor(shieldOf(player) / 3) + temper.buildUnitProb) *
      Math.max(1, temper.warmongerRespect ?? 0) *
      (only ? 2 : 1),
    average =
      everybody.reduce((total, each) => total + weaponsOf(each).length, 0) /
      everybody.length,
    favours =
      Math.floor(game.rng() * 100) > threshold && ours >= Math.floor(average);

  return { defies: !favours && ours > 0 && game.rng() * 3 < 1, favours };
};

const ofPeace = (
  player: Player,
  about: Player,
  head: Player | null,
  proposes: boolean,
  game: Game
): Opinion => {
  const wars = atWarWith(about, game),
    winning = wars.filter(
      (enemy) =>
        remembered(game, enemy, about, WAR_SUCCESS) <
        remembered(game, about, enemy, WAR_SUCCESS)
    ).length,
    losing = wars.length - winning,
    chosen = wars.filter(
      (enemy) => planFor(about, enemy, game) !== null
    ).length,
    // It'd sooner fight on against somebody who wants peace far more than it does, or who can't be asked.
    wouldStop = (): boolean =>
      !isHuman(about, game.clients) &&
      peaceWorth(player, about, game) <= 2 * peaceWorth(about, player, game) &&
      (head === null ||
        head === player ||
        (landOf(player, game) * 100) / Math.max(20, landOf(head, game)) <=
          FAR_LARGER),
    favours =
      about === player
        ? losing >= chosen && winning < losing
        : areEnemies(player, about, game)
        ? (proposes || wouldStop()) && winning > losing
        : feels(player, about, game) >= CAUTIOUS
        ? losing > winning
        : winning > losing;

  return { defies: !favours && winning > 0 && game.rng() < 0.5, favours };
};

const ofEmbargo = (player: Player, about: Player, game: Game): Opinion => {
  if (about === player) {
    return { defies: true, favours: false };
  }

  return {
    favours:
      sharedBy(player, about, game).length > 0
        ? !refusesFor(
            player,
            about,
            'stopTradingRefuseAttitudeThreshold',
            game
          ) &&
          !likesTooWell(
            player,
            about,
            'stopTradingThemRefuseAttitudeThreshold',
            game
          ) &&
          feels(player, about, game) <= CAUTIOUS
        : feels(player, about, game) < CAUTIOUS,
  };
};

const ofWar = (
  player: Player,
  about: Player,
  head: Player | null,
  proposes: boolean,
  game: Game
): Opinion => {
  const would = (): boolean =>
    head !== null &&
    atWarWith(player, game).length === 0 &&
    !refusesFor(player, head, 'declareWarRefuseAttitudeThreshold', game) &&
    !likesTooWell(player, about, 'declareWarThemRefuseAttitudeThreshold', game);

  return {
    favours:
      about !== player &&
      (areEnemies(player, about, game) ||
        ((proposes || would()) && feels(player, about, game) < CAUTIOUS)),
  };
};

const opinionOf = (
  player: Player,
  motion: Motion,
  { council, members }: Chamber,
  proposes: boolean,
  game: Game
): Opinion => {
  const vote = voteCalled(motion.kind()),
    about = motion.player()!,
    head = council.head();

  if (vote.forceCivics) {
    return ofCivics(
      player,
      Object.keys(vote.forceCivics).map((key) => civicCalled(key)!),
      game
    );
  }

  if (vote.tradeRoutes) {
    // Whoever has more cities than most gives away less than they get by not having it.
    return {
      favours:
        game.cities.getByPlayer(player).length <=
        Math.floor(
          (game.cities.filter((city) => !city.destroyed()).length * 2) /
            (civilizations(game.players.entries(), game.rules).length + 1)
        ),
    };
  }

  if (vote.noNukes) {
    return ofNuclearWeapons(player, game);
  }

  if (vote.freeTrade) {
    const cities = game.cities.getByPlayer(player),
      others = civilizations(game.players.entries(), game.rules).filter(
        (other) => other !== player
      ),
      citiesOf = (players: Player[]): number =>
        players.reduce(
          (total, other) => total + game.cities.getByPlayer(other).length,
          0
        ),
      open = others.filter((other) => haveOpenBorders(player, other, game));

    return {
      favours:
        citiesOf(open) <
          cities.reduce((total, city) => total + routesIn(city, game), 0) &&
        citiesOf(others.filter((other) => !open.includes(other))) > 0,
    };
  }

  if (vote.openBorders) {
    return {
      favours: members.every(
        (other) => other === player || wouldOpenBorders(player, other, game)
      ),
    };
  }

  if (vote.forcePeace) {
    return ofPeace(player, about, head, proposes, game);
  }

  if (vote.forceNoTrade) {
    return ofEmbargo(player, about, game);
  }

  if (vote.forceWar) {
    return ofWar(player, about, head, proposes, game);
  }

  return about === player
    ? { defies: game.rng() * 3 < 1, favours: false }
    : {
        favours:
          motion.other() === player ||
          feels(player, about, game) < feels(player, motion.other()!, game),
      };
};

/** Whether `player`, who heads the council, would put `motion` to it. */
export const wouldPropose = (
  player: Player,
  motion: Motion,
  chamber: Chamber,
  game: Game
): boolean =>
  isForSomebody(voteCalled(motion.kind())) ||
  opinionOf(player, motion, chamber, true, game).favours;

/** How `player` votes on `motion`. */
export const computerVote = (
  player: Player,
  motion: Motion,
  chamber: Chamber,
  game: Game
): Choice => {
  const vote = voteCalled(motion.kind()),
    head = chamber.council.head();

  if (isForSomebody(vote)) {
    const { candidates } = chamber;

    const master = masterOf(player, game);

    return candidates.includes(player)
      ? player
      : master !== null && candidates.includes(master)
      ? master
      : candidates
          .map((candidate): [Player, number] => [
            candidate,
            attitudeOf(player, candidate, game),
          ])
          .filter(
            ([, liked]) => liked > (vote.victory ? LIKED_TO_WIN : LIKED_TO_LEAD)
          )
          .sort(([, one], [, other]) => other - one)[0]?.[0] ?? 'abstain';
  }

  // Whoever heads it stands by what they put, and so do their friends.
  if (
    head !== null &&
    (head === player || attitudeLevel(player, head, game) === 'Friendly')
  ) {
    return 'yes';
  }

  const { defies = false, favours } = opinionOf(
    player,
    motion,
    chamber,
    false,
    game
  );

  return favours
    ? 'yes'
    : defies && mayDefy(player, motion, chamber, game)
    ? 'never'
    : 'no';
};

export default computerVote;
