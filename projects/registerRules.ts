import { Game, defaultGame } from '@civ-clone/core-game';
import { buildRequirements, describedRequirements } from './Requirements';
import {
  cityHas,
  deriveBuildRules,
} from '@civ-clone/base-city-lifecycle/lib/deriveBuildRules';
import arrival from './Rules/Turn/arrival';
import build from './Rules/City/build';
import buildCost from './Rules/City/build-cost';
import buildingComplete from './Rules/City/building-complete';
import lost from './Rules/City/lost';
import { projectTable } from './projectTable';
import shareAdvances from './Rules/Research/complete';
import turnStart from './Rules/Player/turn-start';
import { shipRules } from '@civ-clone/base-spaceship/lib/shipRules';
import spaceshipComputer from './Rules/Spaceship/computer';
import spaceshipFlight from './Rules/Spaceship/flight';

const AREA = 'civ4-projects';

export const register = (game: Game): void => {
  // What no city is asked to carry out can still have been, in a saved game.
  game.classes.register(...projectTable.map(({ item }) => item));
  game.requirements.add(
    deriveBuildRules(cityHas(game, () => false)),
    ...buildRequirements
  );
  game.requirements.add(null, ...describedRequirements);
  game.rules.register(
    ...build(game),
    ...buildCost(game),
    ...buildingComplete(game),
    ...lost(game),
    ...shareAdvances(game),
    ...turnStart(game),
    ...spaceshipComputer(game),
    ...spaceshipFlight(game),
    // Before the ship's own rules have it arrive.
    ...arrival(game),
    ...shipRules(AREA, game)
  );
};

register(defaultGame);

export default register;
