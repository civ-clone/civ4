// How each leader plays a computer player's turns: by what the table says of them, or for one from elsewhere what they're
//  good at.
import {
  Aggressive,
  Civilized,
  Expansionist,
  Friendly,
  Militaristic,
  NormalAggression,
  NormalDevelopment,
  NormalMilitarism,
  Perfectionist,
} from '@civ-clone/library-civilization/Traits';
import { KnownLeader, leaderTable } from '../civilizations/leaderTable';
import { advanceWorth, learningWorth } from './lib/advanceWorth';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { Game } from '@civ-clone/core-game';
import { advanceTable } from '../science/advanceTable';
import { knownBuilding } from '../buildings/buildingTable';
import { personalityRules } from '@civ-clone/base-leader-personality/lib/personalityRules';
import registerPersonalities from '@civ-clone/base-leader-personality/registerPersonalities';
import { knownUnit } from '../unit/unitTable';

type LeaderTrait = typeof Aggressive;

/** One who goes to war with a chance in this many, or better, is quick to, and one in this many or worse slow. */
const QUICK = 50,
  SLOW = 300;

/** In how many of a hundred turns one's cities build units: a soldier, and one who isn't. */
const ARMED = 35,
  UNARMED = 20;

/** The side a leader takes on each of the three scales the shared computer players go by. */
export const leaderTraits = ({ entry, traits }: KnownLeader): LeaderTrait[] => {
  const has = (...names: string[]): boolean =>
    names.some((name) => traits.includes(name));

  return [
    (entry === null ? has('Aggressive') : (entry.maxWarRand ?? 0) <= QUICK)
      ? Aggressive
      : entry !== null && (entry.maxWarRand ?? 0) >= SLOW
      ? Friendly
      : NormalAggression,
    has('Imperialistic', 'Expansive')
      ? Expansionist
      : has('Philosophical', 'Industrious')
      ? Perfectionist
      : NormalDevelopment,
    (entry === null ? has('Protective') : entry.buildUnitProb >= ARMED)
      ? Militaristic
      : entry !== null && entry.buildUnitProb <= UNARMED
      ? Civilized
      : NormalMilitarism,
  ];
};

/** Has the computer players know each of `leaders` by them. */
export const registerTraits = (game: Game, leaders: KnownLeader[]): void =>
  leaders.forEach((known): void =>
    game.traits.register(
      ...leaderTraits(known).map((TraitType) => new TraitType(known.leader))
    )
  );

const isA = (Type: object, item: object): boolean =>
  Object.prototype.isPrototypeOf.call(Type, item);

export const register = (game: Game): void => {
  registerPersonalities(game);
  registerTraits(game, leaderTable);

  game.rules.register(
    ...personalityRules(
      'civ4-computer-player',
      {
        gradeOf: (AdvanceType, player) =>
          advanceWorth(AdvanceType, player, game),
        learningGradeOf: learningWorth,
        isForScience: (item) =>
          (knownBuilding(item as typeof CityImprovement)?.entry
            .commerceModifiers?.research ?? 0) > 0,
        isImprovement: (item) =>
          isA(CityImprovement, item) &&
          knownBuilding(item as typeof CityImprovement)?.limit === null,
        isMilitary: (item) => (knownUnit(item as any)?.entry.combat ?? 0) > 0,
        wantedAdvances: () =>
          advanceTable
            .filter(({ entry }) => !entry.repeat)
            .map(({ advance }) => advance),
      },
      game
    )
  );
};

export default register;
