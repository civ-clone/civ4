import Built from '@civ-clone/core-world/Rules/Built';
import Distribution from '@civ-clone/core-goody-hut/Rules/Distribution';
import { Game } from '@civ-clone/core-game';
/** Each land has as many villages as its size calls for, where there's room for them: not by a resource, or each other. */
export declare const getRules: (
  game: Pick<
    Game,
    'goodyHuts' | 'landMasses' | 'rng' | 'rules' | 'terrainFeatures'
  >
) => (Built | Distribution)[];
export default getRules;
