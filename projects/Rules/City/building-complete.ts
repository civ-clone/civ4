import { ApolloProgramme, Internet } from '../../Projects';
import { BuildableInstance } from '@civ-clone/core-city-build/Buildable';
import BuildingComplete from '@civ-clone/core-city-build/Rules/BulidingComplete';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { High } from '@civ-clone/core-rule/Priorities';
import Part from '@civ-clone/core-spaceship/Part';
import Project from '../../Project';
import { projectsDone } from '../../ProjectRegistry';
import { shareEverything } from '../../lib/shareAdvances';
import { shipFor } from '../../lib/ship';

/** What a project that's done brings, and each part joining its ship. */
export const getRules = (game: Game): BuildingComplete[] => [
  // Before the city looks for something else to build, by what has been done.
  new BuildingComplete(
    'civ4-projects:city/building-complete/project',
    new High(),
    new Criterion(
      (cityBuild: CityBuild, built: BuildableInstance): boolean =>
        built instanceof Project
    ),
    new Effect((cityBuild: CityBuild, built: BuildableInstance): void => {
      const project = built as Project;

      game.extension(projectsDone).register(project);
      game.engine.emit('project:completed', project, cityBuild.city());

      if (project instanceof ApolloProgramme) {
        shipFor(project.player(), game);
      }

      if (project instanceof Internet) {
        shareEverything(game);
      }
    })
  ),
  new BuildingComplete(
    'civ4-projects:city/building-complete/part',
    new High(),
    new Criterion(
      (cityBuild: CityBuild, built: BuildableInstance): boolean =>
        built instanceof Part
    ),
    new Effect((cityBuild: CityBuild, built: BuildableInstance): void =>
      shipFor(cityBuild.city().player(), game).add(built as Part)
    )
  ),
];

export default getRules;
