// Made by tools/make-tables.py from Beyond the Sword 3.19: change that, not this.

export interface VoteSourceEntry {
  key: string;
  name: string;
  voteInterval: number;
  religionYields?: { production: number };
}

export const voteSources: VoteSourceEntry[] = [
  {
    key: 'Un',
    name: 'Un',
    voteInterval: 5,
  },
  {
    key: 'Pope',
    name: 'Pope',
    voteInterval: 9,
    religionYields: {
      production: 2,
    },
  },
];

export default voteSources;
