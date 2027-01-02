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

/** Whatever most leaders have for something that isn't a number, which may be nothing. */
const mostOf = <T>(read: (entry: LeaderEntry) => T): T => {
  const all = own.map(read),
    times = (value: T): number => all.filter((each) => each === value).length;

  return all.reduce((most, each) => (times(each) > times(most) ? each : most));
};

/** Who leads a civilization the tables don't have, and so has no numbers: the middle of them all, or what most have. */
export const usualLeader: LeaderEntry = {
  ...usualOf((entry) => entry),
  key: 'Usual',
  name: 'Usual',
  contactDelays: usualOf(({ contactDelays }) => contactDelays),
  contactRands: usualOf(({ contactRands }) => contactRands),
  memoryAttitudePercents: usualOf(
    ({ memoryAttitudePercents }) => memoryAttitudePercents
  ),
  memoryDecays: usualOf(({ memoryDecays }) => memoryDecays),
  noWarAttitudeProbs: usualOf(({ noWarAttitudeProbs }) => noWarAttitudeProbs),
  // Each level they feel for somebody that they still refuse something at.
  ...Object.fromEntries(
    [
      ...new Set(
        own.flatMap((entry) =>
          Object.keys(entry).filter((name) =>
            name.endsWith('AttitudeThreshold')
          )
        )
      ),
    ].map((name) => [name, mostOf((entry) => entry[name as keyof LeaderEntry])])
  ),
} as LeaderEntry;

/** The numbers `player`'s leader feels and decides by. */
export const temperOf = (player: Player): LeaderEntry =>
  knownLeader(player.civilization()?.leader() ?? null)?.entry ?? usualLeader;

export default temperOf;
