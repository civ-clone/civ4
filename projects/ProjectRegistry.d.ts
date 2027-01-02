import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
import Project from './Project';
/** Every project anybody has carried out. */
export declare class ProjectRegistry extends EntityRegistry<Project> {
  constructor();
  /** How many of `Type` there are: `player`'s, or anybody's. */
  count(Type: typeof Project, player?: Player | null): number;
}
/** Saved with the game. */
export declare const projectsDone: import('@civ-clone/core-game/Extension').Extension<ProjectRegistry>;
export default ProjectRegistry;
