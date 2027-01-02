import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** Whom or what an event leaves its mark on. */
export type Touched = City | Player | Tile | Unit;

/** What events have left somebody, or somewhere, with for good or for a while: how much of each thing, by its name. */
export class Fortune extends DataObject {
  private _of: Touched;
  private _marks: { [name: string]: number } = {};

  constructor(of: Touched) {
    super();

    this._of = of;

    this.addKey('marks', 'of');
  }

  marks(): { [name: string]: number } {
    return { ...this._marks };
  }

  /** What they have of those whose names begin with `prefix`, by the rest of each name. */
  marksOf(prefix: string): [name: string, amount: number][] {
    return Object.entries(this._marks)
      .filter(([name]) => name.startsWith(prefix))
      .map(([name, amount]) => [name.slice(prefix.length), amount]);
  }

  of(): Touched {
    return this._of;
  }

  amount(name: string): number {
    return this._marks[name] ?? 0;
  }

  /** `amount` of it from now on, and none at all where that's nothing. */
  set(name: string, amount: number): void {
    const { [name]: _, ...others } = this._marks;

    this._marks = amount === 0 ? others : { ...others, [name]: amount };
  }

  isEmpty(): boolean {
    return Object.keys(this._marks).length === 0;
  }
}

export class FortuneRegistry extends EntityRegistry<Fortune> {
  private _bySubject = this.index((fortune: Fortune): Touched => fortune.of());

  constructor() {
    super(Fortune);
  }

  getBySubject(of: Touched): Fortune | null {
    return this._bySubject.get(of)[0] ?? null;
  }

  /** As much more of `name` for `of`, kept only while there's something to keep. */
  add(of: Touched, name: string, amount: number): void {
    const existing = this.getBySubject(of),
      fortune = existing ?? new Fortune(of);

    fortune.set(name, fortune.amount(name) + amount);

    if (existing === null && !fortune.isEmpty()) {
      this.register(fortune);
    } else if (existing !== null && fortune.isEmpty()) {
      this.unregister(fortune);
    }
  }

  /** What's gone, or somebody else's now, has nothing of it left. */
  forget(of: Touched): void {
    const fortune = this.getBySubject(of);

    if (fortune !== null) {
      this.unregister(fortune);
    }
  }
}

/** Saved with the game. */
export const fortunes = defineExtension('civ4-events:fortunes', {
  create: () => new FortuneRegistry(),
  disposition: 'state',
});

type Extended = Pick<Game, 'extension'>;

/** How much of `name` events have left `of` with. */
export const fortuneOf = (of: Touched, name: string, game: Extended): number =>
  game.extension(fortunes).getBySubject(of)?.amount(name) ?? 0;

/** The same of every name that begins with `prefix`. */
export const fortunesOf = (
  of: Touched,
  prefix: string,
  game: Extended
): [name: string, amount: number][] =>
  game.extension(fortunes).getBySubject(of)?.marksOf(prefix) ?? [];

// What each is called.
export const HAPPY = 'happy',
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
export const buildingFortunes = (
  of: City | Player,
  kind: string,
  game: Extended
): [name: string, amount: number][] =>
  fortunesOf(of, `${BUILDING}${kind}:`, game);

export default Fortune;
