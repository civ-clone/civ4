// Made by tools/make-tables.py from Beyond the Sword 3.19: change that, not this.

export interface VictoryEntry {
  key: string;
  name: string;
  targetScore?: boolean;
  permanent?: boolean;
  endScore?: boolean;
  conquest?: boolean;
  populationPercentLead?: number;
  landPercent?: number;
  minLandPercent?: number;
  cityCulture?: string;
  numCultureCities?: number;
  victoryDelayTurns?: number;
  diploVote?: boolean;
}

export const victories: VictoryEntry[] = [
  {
    key: 'Score',
    name: 'Score',
    targetScore: true,
    permanent: true,
  },
  {
    key: 'Time',
    name: 'Time',
    endScore: true,
  },
  {
    key: 'Conquest',
    name: 'Conquest',
    conquest: true,
  },
  {
    key: 'Domination',
    name: 'Domination',
    populationPercentLead: 25,
    landPercent: 78,
    minLandPercent: 51,
  },
  {
    key: 'Cultural',
    name: 'Cultural',
    cityCulture: 'Legendary',
    numCultureCities: 3,
  },
  {
    key: 'SpaceRace',
    name: 'Space Race',
    victoryDelayTurns: 10,
  },
  {
    key: 'Diplomatic',
    name: 'Diplomatic',
    diploVote: true,
  },
];

export default victories;
