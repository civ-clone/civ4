import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
/**
 * Works out everybody's borders again, and has anybody idle in a city that comes by land near enough to work find work on
 *  it, be it the city's own or another's of the same player: whoever lost theirs to somebody else's culture is idle until
 *  then. Everybody at work stays where they are. `founded` is a city that nobody works for yet, and `taken` one that has
 *  just changed hands, whose land is as new to those it has come to as any.
 */
export declare const redraw: (
  game: Game,
  {
    founded,
    taken,
  }?: {
    founded?: City;
    taken?: City;
  }
) => void;
export default redraw;
