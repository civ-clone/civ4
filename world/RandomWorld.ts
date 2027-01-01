import {
  Desert,
  Grassland,
  Ice,
  Mountains,
  Ocean,
  Plains,
  Tundra,
} from './Terrains';
import { Forest } from '@civ-clone/base-terrain-forest/Forest';
import { Hills } from '@civ-clone/base-terrain-hills/Hills';
import { Jungle } from '@civ-clone/base-terrain-jungle/Jungle';
import { RandomWorld } from '@civ-clone/base-random-world/RandomWorldGenerator';
import { Swamp } from '@civ-clone/base-terrain-swamp/Swamp';

/**
 * What a random world is made of. Its hills, woods and swamps are made as terrains, as other games have them, and then
 *  into what lies over the ground here (`lib/shapeLand`). Its rivers are laid once it's there (`lib/layRivers`).
 */
export const randomWorld: RandomWorld = {
  id: 'civ4-random',
  evenly: true,
  // What the game's usual map script leaves above High, Medium and Low seas.
  land: [0.16, 0.22, 0.3],
  poles: false,
  rivers: false,
  youngIsRough: true,
  terrainTypes: [
    Desert,
    Plains,
    Grassland,
    Forest,
    Hills,
    Mountains,
    Tundra,
    Ice,
    Swamp,
    Jungle,
    Ocean,
  ],
};

export default randomWorld;
