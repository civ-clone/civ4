import { ProjectEntry } from '../tables/projects';
import Buildable from '@civ-clone/core-city-build/Buildable';
import Part from '@civ-clone/core-spaceship/Part';
import Project from './Project';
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
export declare const projectTable: KnownProject[];
export declare const partTable: KnownPart[];
/** How many turns a ship with every part takes to arrive. */
export declare const FLIGHT_TURNS: number;
/** What the tables say of `item`, if it's one of these. */
export declare const knownProject: (
  item: typeof Buildable | Function
) => KnownProject | KnownPart | null;
export declare const isPart: (
  known: KnownProject | KnownPart
) => known is KnownPart;
