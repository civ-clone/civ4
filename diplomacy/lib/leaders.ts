import { LeaderEntry, leaders } from '../../tables/leaders';
import Player from '@civ-clone/core-player/Player';
import { knownLeader } from '../../civilizations/leaderTable';

const median = (values: number[]): number =>
  values.slice().sort((one, other) => one - other)[
    Math.floor(values.length / 2)
  ];

const own = leaders.filter(({ key }) => key !== 'Barbarian');

/** The middle one of all the leaders' numbers for everything they have one for, by name. */
const usualOf = (
  read: (entry: LeaderEntry) => object | undefined
): { [name: string]: number } => {
  const all = own.map(
      (entry) => (read(entry) ?? {}) as Record<string, unknown>
    ),
    names = new Set(
      all.flatMap((numbers) =>
        Object.keys(numbers).filter((name) => typeof numbers[name] === 'number')
      )
    );

  return Object.fromEntries(
    [...names].map((name) => [
      name,
      median(all.map((numbers) => (numbers[name] as number | undefined) ?? 0)),
    ])
  );
};

/** Who leads a civilization the tables don't have, and so has no numbers: the middle of them all. */
export const usualLeader: LeaderEntry = {
  ...usualOf((entry) => entry),
  key: 'Usual',
  name: 'Usual',
  contactRands: usualOf(({ contactRands }) => contactRands),
  memoryAttitudePercents: usualOf(
    ({ memoryAttitudePercents }) => memoryAttitudePercents
  ),
  memoryDecays: usualOf(({ memoryDecays }) => memoryDecays),
  noWarAttitudeProbs: usualOf(({ noWarAttitudeProbs }) => noWarAttitudeProbs),
} as LeaderEntry;

/** The numbers `player`'s leader feels and decides by. */
export const temperOf = (player: Player): LeaderEntry =>
  knownLeader(player.civilization()?.leader() ?? null)?.entry ?? usualLeader;

export default temperOf;
