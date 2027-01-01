// Made by tools/make-tables.py from Beyond the Sword 3.19: change that, not this.

export interface RouteEntry {
  key: string;
  name: string;
  rank: number;
  movement: number;
  flatMovement: number;
  techMovementChanges?: { [name: string]: number };
  prereqOrBonuses?: string[][];
}

export const routes: RouteEntry[] = [
  {
    key: 'Road',
    name: 'Road',
    rank: 1,
    movement: 30,
    flatMovement: 30,
    techMovementChanges: {
      Engineering: -10,
    },
  },
  {
    key: 'Railroad',
    name: 'Railroad',
    rank: 2,
    movement: 20,
    flatMovement: 6,
    prereqOrBonuses: [['Coal'], ['Oil']],
  },
];

export default routes;
