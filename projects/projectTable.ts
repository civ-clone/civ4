import {
  ApolloProgramme,
  Internet,
  ManhattanProject,
  StrategicDefenceInitiative,
} from './Projects';
import { ProjectEntry, projects } from '../tables/projects';
import {
  SpaceshipCasing,
  SpaceshipCockpit,
  SpaceshipDockingBay,
  SpaceshipEngine,
  SpaceshipLifeSupport,
  SpaceshipStasisChamber,
  SpaceshipThrusters,
} from '@civ-clone/base-spaceship/lib/Parts';
import Buildable from '@civ-clone/core-city-build/Buildable';
import Part from '@civ-clone/core-spaceship/Part';
import Project from './Project';
import { victories } from '../tables/victories';

/** A project, or a part of a spaceship, which the tables count as one. */
export interface Known<Type> {
  item: Type;
  entry: ProjectEntry;
  /** How many there can be: in the world, or of each player's. */
  limit: number;
}

export type KnownProject = Known<typeof Project>;

export interface KnownPart extends Known<typeof Part> {
  /** How many of them a ship needs to leave at all. Without the rest it's slower, or may never arrive. */
  least: number;
}

const SPACE_RACE = 'SpaceRace',
  classes: { [key: string]: typeof Project } = {
    ApolloProgram: ApolloProgramme,
    SDI: StrategicDefenceInitiative,
    TheInternet: Internet,
    TheManhattanProject: ManhattanProject,
  },
  parts: { [key: string]: typeof Part } = {
    SSCasing: SpaceshipCasing,
    SSCockpit: SpaceshipCockpit,
    SSDockingBay: SpaceshipDockingBay,
    SSEngine: SpaceshipEngine,
    SSLifeSupport: SpaceshipLifeSupport,
    SSStasisChamber: SpaceshipStasisChamber,
    SSThrusters: SpaceshipThrusters,
  };

export const projectTable: KnownProject[] = projects
  .filter(({ spaceship }) => !spaceship)
  .map((entry) => ({
    item: classes[entry.key],
    entry,
    limit: entry.maxGlobalInstances ?? entry.maxTeamInstances!,
  }));

export const partTable: KnownPart[] = projects
  .filter(({ spaceship }) => spaceship)
  .map((entry) => ({
    item: parts[entry.key],
    entry,
    limit: entry.maxTeamInstances!,
    least:
      entry.victoryMinThresholds?.[SPACE_RACE] ??
      entry.victoryThresholds![SPACE_RACE],
  }));

/** How many turns a ship with every part takes to arrive. */
export const FLIGHT_TURNS = victories.find(({ key }) => key === SPACE_RACE)!
  .victoryDelayTurns!;

const byClass = new Map<Function, KnownProject | KnownPart>(
  [...projectTable, ...partTable].map((known) => [known.item, known])
);

/** What the tables say of `item`, if it's one of these. */
export const knownProject = (
  item: typeof Buildable | Function
): KnownProject | KnownPart | null => byClass.get(item) ?? null;

export const isPart = (known: KnownProject | KnownPart): known is KnownPart =>
  'least' in known;
