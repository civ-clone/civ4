import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import { GreatPersonPoints } from '@civ-clone/core-great-person/Yields';
/** As what 100 becomes, how much faster `city` has great people than it would: by what's in it, its player's wonders, leader and civics, and the times. */
export declare const greatPeoplePercent: (city: City, game: Game) => number;
/** What `city` gathers each turn towards a great person of each kind: by its specialists, and by its wonders, even those that are no other use any more. */
export declare const greatPeoplePoints: (
  city: City,
  game: Game
) => [Points: typeof GreatPersonPoints, amount: number][];
