import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** Whom or what an event leaves its mark on. */
export type Touched = City | Player | Tile | Unit;
/** What events have left somebody, or somewhere, with for good or for a while: how much of each thing, by its name. */
export declare class Fortune extends DataObject {
  private _of;
  private _marks;
  constructor(of: Touched);
  marks(): {
    [name: string]: number;
  };
  /** What they have of those whose names begin with `prefix`, by the rest of each name. */
  marksOf(prefix: string): [name: string, amount: number][];
  of(): Touched;
  amount(name: string): number;
  /** `amount` of it from now on, and none at all where that's nothing. */
  set(name: string, amount: number): void;
  isEmpty(): boolean;
}
export declare class FortuneRegistry extends EntityRegistry<Fortune> {
  private _bySubject;
  constructor();
  getBySubject(of: Touched): Fortune | null;
  /** As much more of `name` for `of`, kept only while there's something to keep. */
  add(of: Touched, name: string, amount: number): void;
  /** What's gone, or somebody else's now, has nothing of it left. */
  forget(of: Touched): void;
}
/** Saved with the game. */
export declare const fortunes: import('@civ-clone/core-game').Extension<FortuneRegistry>;
type Extended = Pick<Game, 'extension'>;
/** How much of `name` events have left `of` with. */
export declare const fortuneOf: (
  of: Touched,
  name: string,
  game: Extended
) => number;
/** The same of every name that begins with `prefix`. */
export declare const fortunesOf: (
  of: Touched,
  prefix: string,
  game: Extended
) => [name: string, amount: number][];
export declare const HAPPY = 'happy',
  HEALTH = 'health',
  /** For how many turns yet somebody's people are a little happier. */
  HAPPY_TURNS = 'happy-turns',
  /** The percentage more or less that everything goes up by. */
  INFLATION = 'inflation',
  /** The turn until which a unit can't move. */
  HELD_UNTIL = 'held-until',
  SPACE = 'space',
  FREE_UNITS = 'free-units',
  /** And what these begin with: a resource they can see, whoever they've made better at fighting and how, and so on. */
  REVEALED = 'revealed:',
  PROMOTION = 'promotion:',
  SPECIALIST = 'specialist:',
  YIELD = 'yield:',
  BUILDING = 'building:';
/** What events have a class of building do besides, as the tables name it: a yield, happiness or health. */
export declare const buildingFortunes: (
  of: City | Player,
  kind: string,
  game: Extended
) => [name: string, amount: number][];
export default Fortune;
