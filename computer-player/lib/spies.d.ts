import { MissionOffer } from '../../espionage/lib/missions';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
/** Whom `player` would send spies to: nobody they're friends with, and nobody they've little to spend on, whoever there's most on first. */
export declare const marksOf: (player: Player, game: Game) => Player[];
/** The best `spy` could do to `on` where they are, if it's worth doing: the most for what it costs, and of two as good, the dearer. */
export declare const bestMission: (
  spy: Unit,
  on: Player,
  game: Game
) => MissionOffer | null;
/** Whether `spy` has lain low for as long as it's any use to, which makes all they do the cheaper. */
export declare const isReady: (spy: Unit, game: Game) => boolean;
/** The cities of `mark`'s that `spy`'s player has seen and they can get to, the nearest first. */
export declare const waysIn: (spy: Unit, mark: Player, game: Game) => City[];
/** How many spies `city`'s player has any use for from there: one for each of those they'd spy on with a city on the same land, as they go on foot, and no more than a couple. */
export declare const spiesWanted: (city: City, game: Game) => number;
/** Whose land `spy` is at work on, if it's a city of somebody worth spying on. */
export declare const placeOfWork: (spy: Unit, game: Game) => Player | null;
