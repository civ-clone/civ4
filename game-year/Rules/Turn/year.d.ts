import Year from '@civ-clone/core-game-year/Rules/Year';
/** The year of `turn`, the first being 1. The last of them go on as they end. */
export declare const yearOf: (turn: number) => number;
export declare const getRules: () => Year[];
export default getRules;
