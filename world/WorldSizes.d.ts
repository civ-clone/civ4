import WorldSize from '@civ-clone/core-world-generator/WorldSize';
/** As many as the game itself seats. */
export declare const MOST_PLAYERS = 18;
/** The game's six sizes. */
export declare const newGameSizes: () => WorldSize[];
export declare const customLimits: Readonly<{
  players: 7;
  minPlayers: number;
  maxPlayers: number;
  topologyId: 'square';
  minWidth: 32;
  maxWidth: 160;
  minHeight: 20;
  maxHeight: 100;
  minArea: 800;
  maxArea: 16000;
}>;
export declare const register: (
  registry?: import('@civ-clone/core-world-generator/WorldSizeRegistry').WorldSizeRegistry
) => void;
