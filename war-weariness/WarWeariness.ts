import { WarWearinessRegistry } from '@civ-clone/base-war-weariness/WarWeariness';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** How weary each player's people are of each war, in hundredths of a point, saved with the game. */
export const warWeariness = defineExtension('civ4-war-weariness:weariness', {
  create: () => new WarWearinessRegistry(),
  disposition: 'state',
});

export default warWeariness;
