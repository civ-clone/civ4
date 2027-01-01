import * as Leaders from './Leaders';
import { LeaderEntry, leaders } from '../tables/leaders';
import Leader from '@civ-clone/core-civilization/Leader';

/** A leader, with what the table says of them, if it's one of its own, and what they're good at. */
export interface KnownLeader {
  leader: typeof Leader;
  entry: LeaderEntry | null;
  traits: string[];
}

// The class of each leader the table calls something else.
const named: { [key: string]: string } = {
  Alexander: 'AlexanderTheGreat',
  Asoka: 'Ashoka',
  AugustusCaesar: 'Augustus',
  Bismarck: 'OttoVonBismarck',
  Catherine: 'CatherineTheGreat',
  Churchill: 'WinstonChurchill',
  Cyrus: 'CyrusTheGreat',
  DeGaulle: 'CharlesDeGaulle',
  Elizabeth: 'ElizabethI',
  Frederick: 'FrederickTheGreat',
  Gandhi: 'MahatmaGandhi',
  Hannibal: 'HannibalBarca',
  Isabella: 'IsabellaI',
  Lincoln: 'AbrahamLincoln',
  Montezuma: 'MoctezumaII',
  Napoleon: 'NapoleonI',
  PacalII: 'KinichJanaabPakal',
  Peter: 'PeterTheGreat',
  Ragnar: 'RagnarLodbrok',
  Roosevelt: 'FranklinDRoosevelt',
  Stalin: 'JosephStalin',
  Suleiman: 'SuleimanTheMagnificent',
  Tokugawa: 'TokugawaIeyasu',
  WangKon: 'TaejoWangGeon',
  Washington: 'GeorgeWashington',
  WillemVanOranje: 'WilliamOfOrange',
};

/** Every leader of the game's own, in its order. */
export const leaderTable: KnownLeader[] = leaders
  .filter(({ key }) => key !== 'Barbarian')
  .map((entry) => ({
    leader: (Leaders as { [name: string]: typeof Leader })[
      named[entry.key] ?? entry.key
    ],
    entry,
    traits: Object.keys(entry.traits ?? {}),
  }));

const byLeader = new Map<Function, KnownLeader>(
  leaderTable.map((known) => [known.leader, known])
);

/** What's known of `leader`, or nothing for one the rules haven't been told of. */
export const knownLeader = (leader: Leader | null): KnownLeader | null =>
  leader === null ? null : byLeader.get(leader.constructor) ?? null;

/** Tells the rules of leaders of civilizations from elsewhere, and what they're good at, as the traits' table has it. */
export const addLeaders = (
  known: { leader: typeof Leader; traits: string[] }[]
): void =>
  known.forEach(({ leader, traits }): void => {
    byLeader.set(leader, { entry: null, leader, traits });
  });

export default leaderTable;
