import { KnownUnit } from '../unitTable';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/** The version of a class of unit that `player`'s civilization has, or nothing if it has none. */
export declare const unitFor: (
  player: Player,
  kind: string
) => KnownUnit | null;
/** What `player` upgrades `known` to, a step at a time: their own version of each kind it leads to. */
export declare const nextOf: (
  player: Player,
  { entry }: KnownUnit
) => KnownUnit[];
/** Everything `player` could ever make of `known`, however many steps on. */
export declare const laterThan: (
  player: Player,
  known: KnownUnit,
  found?: Set<KnownUnit>
) => Set<KnownUnit>;
/** Whether a city where `city` is may train `known` at all: its ships by enough water, and the rest on enough land. */
export declare const isTrainingGround: (
  { entry }: KnownUnit,
  city: City,
  game: Pick<Game, 'landMasses'>
) => boolean;
/** Whether `city` has all it takes to train `known`, even if that's outdone by what it leads to. */
export declare const hasWhatItTakes: (
  known: KnownUnit,
  city: City,
  game: Game
) => boolean;
/**
 * Whether all that `known` leads to, or something later on each way, could be trained in `city` in its place: Warriors
 *  are still to be had by whoever has the Copper for Axemen but not for Spearmen.
 */
export declare const isOutdone: (
  known: KnownUnit,
  city: City,
  game: Game
) => boolean;
/** What `player` pays in production for one of `known`, or, for nobody in particular, what it usually costs. */
export declare const trainingCost: (
  { entry }: KnownUnit,
  player: Player | null,
  game: Pick<Game, 'clients' | 'difficulty' | 'playerResearch'>
) => number;
/** Whether any city ever trains one: not beasts, nor the great, who come of themselves. */
export declare const isTrained: ({ entry }: KnownUnit) => boolean;
