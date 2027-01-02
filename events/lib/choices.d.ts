import { EventEntry } from '../../tables/events';
import Advance from '@civ-clone/core-science/Advance';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Happening from '../Happening';
import Player from '@civ-clone/core-player/Player';
/** The one city that `choice` is felt in, or nothing where it's felt by all its player has: `undefined` if that city's gone. */
export declare const cityOf: (
  { pickCity, pickOtherPlayerCity }: EventEntry,
  happening: Happening
) => City | null | undefined;
/** The cities `choice` is felt in. */
export declare const citiesOf: (
  choice: EventEntry,
  happening: Happening,
  game: Game
) => City[];
/** What `choice` has its player find out something of: what it names, or else what they're at, or the most in its line. */
export declare const advanceFor: (
  choice: EventEntry,
  happening: Happening,
  game: Game
) => typeof Advance | null;
/** What an advance costs `player`. */
export declare const priceOf: (
  advance: typeof Advance,
  player: Player,
  game: Game
) => number;
/** The least and the most gold `choice` brings its player, or costs them where it's below nothing. */
export declare const goldOf: (
  choice: EventEntry,
  happening: Happening,
  game: Game
) => [least: number, most: number];
/** The cities of `player` that the religion `happening` is about would be new to, where `choice` takes it. */
export declare const unconverted: (
  player: Player | null,
  { maxNumReligions }: EventEntry,
  happening: Happening,
  game: Game
) => City[];
export declare const improvementCalled: (
  key: string | undefined
) => import('../../improvements/improvementTable').KnownImprovement | null;
export declare const featureCalled: (key: string | undefined) => {
  feature: typeof import('@civ-clone/core-terrain-feature/TerrainFeature').TerrainFeature;
  entry: import('../../tables/features').FeatureEntry;
} | null;
/** Whether all that the choice the tables call `key` would do can be done, and paid for. */
export declare const mayChoose: (
  key: string,
  happening: Happening,
  game: Game
) => boolean;
/** What `happening`'s player may do about it. */
export declare const choicesFor: (happening: Happening, game: Game) => string[];
