import { KnownPart, KnownProject } from '../projectTable';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
type ProjectGame = Pick<
  Game,
  'cities' | 'cityBuilds' | 'extension' | 'spaceships'
>;
/** Whether `city`'s player has room for another, besides those their other cities are at work on. */
export declare const hasRoom: (
  known: KnownProject | KnownPart,
  city: City,
  game: ProjectGame
) => boolean;
/** Whether what has to have been done first has been: by anybody, or by this player. */
export declare const isReadyFor: (
  known: KnownProject | KnownPart,
  city: City,
  game: Pick<Game, 'extension' | 'spaceships'>
) => boolean;
export {};
