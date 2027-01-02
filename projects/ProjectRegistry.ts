import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
import Project from './Project';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** Every project anybody has carried out. */
export class ProjectRegistry extends EntityRegistry<Project> {
  constructor() {
    super(Project);
  }

  /** How many of `Type` there are: `player`'s, or anybody's. */
  count(Type: typeof Project, player: Player | null = null): number {
    return this.filter(
      (project) =>
        project instanceof Type &&
        (player === null || project.player() === player)
    ).length;
  }
}

/** Saved with the game. */
export const projectsDone = defineExtension('civ4-projects:done', {
  create: () => new ProjectRegistry(),
  disposition: 'state',
});

export default ProjectRegistry;
