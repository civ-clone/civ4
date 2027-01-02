import Yield from '@civ-clone/core-yield/Yield';
/** How many more people there's room for in a city that makes `yields` before one of them would be angry: less than 0 with some who are already. */
export declare const roomFor: (yields: Yield[]) => number;
/** How many more it has before they'd be ill. */
export declare const healthLeft: (yields: Yield[]) => number;
