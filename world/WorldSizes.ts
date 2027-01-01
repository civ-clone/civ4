import WorldSize from '@civ-clone/core-world-generator/WorldSize';
import { instance as worldSizeRegistryInstance } from '@civ-clone/core-world-generator/WorldSizeRegistry';
import { TILES_TO_A_STEP } from './lib/worldSize';
import { worlds } from '../tables/worlds';

/** As many as the game itself seats. */
export const MOST_PLAYERS = 18;

// What other games call these sizes, which the page has words for.
const keys: { [key: string]: string } = { Standard: 'normal' },
  players = { minPlayers: 2, maxPlayers: MOST_PLAYERS };

/** The game's six sizes. */
export const newGameSizes = (): WorldSize[] =>
  worlds.map(
    ({ defaultPlayers, gridHeight, gridWidth, key }) =>
      new WorldSize(
        keys[key] ?? key.toLowerCase(),
        gridWidth * TILES_TO_A_STEP,
        gridHeight * TILES_TO_A_STEP,
        {
          topologyId: 'square',
          ...players,
          players: defaultPlayers,
          earth: false,
        }
      )
  );

export const customLimits = Object.freeze({
  topologyId: 'square',
  minWidth: 32,
  maxWidth: 160,
  minHeight: 20,
  maxHeight: 100,
  minArea: 800,
  maxArea: 16000,
  ...players,
  players: 7,
});

export const register = (registry = worldSizeRegistryInstance): void => {
  registry.register(
    ...newGameSizes().filter((size) => registry.getByKey(size.key()) === null)
  );
  registry.setCustomLimits(customLimits);
};
