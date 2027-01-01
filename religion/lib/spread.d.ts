import { KnownReligion } from '../religionTable';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
/** `known` comes to `city`, which has it from then on. */
export declare const giveReligion: (
  city: City,
  known: KnownReligion,
  game: Game
) => void;
/** Whether `known` may come to `city`: under some civics only the state's own does. */
export declare const mayTakeHold: (
  city: City,
  known: KnownReligion,
  game: Pick<Game, 'extension'>
) => boolean;
/** How likely `known` is to come to `city` by itself this turn, out of a thousand: by the nearest it's spread from. */
export declare const spreadChance: (
  city: City,
  known: KnownReligion,
  game: Game
) => number;
/** A turn in which a religion may come by itself to `city`: only to one that has none. */
export declare const mayComeTo: (city: City, game: Game) => void;
