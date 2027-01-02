import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/** What's known of somebody by as much as has been gathered against them, without a spy, and without any of it being spent. */
export type Knowledge =
  | 'CityVisibility'
  | 'InvestigateCity'
  | 'SeeDemographics'
  | 'SeeResearch';
/** What `player` has to have gathered against `on` to know that, of `city` where it's of a city: more, the more's gathered against them in turn. */
export declare const neededFor: (
  knowledge: Knowledge,
  player: Player,
  on: Player,
  city: City | null,
  game: Game
) => number | null;
/** Whether `player` knows that of `on`, or of `city` of theirs. */
export declare const knows: (
  knowledge: Knowledge,
  player: Player,
  on: Player,
  game: Game,
  city?: City | null
) => boolean;
/** Everybody else's cities that `player` can see into the streets of. */
export declare const citiesInSight: (player: Player, game: Game) => City[];
