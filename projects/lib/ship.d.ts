import { Game } from '@civ-clone/core-game';
import Part from '@civ-clone/core-spaceship/Part';
import Player from '@civ-clone/core-player/Player';
import Spaceship from '@civ-clone/core-spaceship/Spaceship';
export type ShipGame = Pick<Game, 'rules' | 'spaceships' | 'turn' | 'year'>;
/** The ship `player` is building or has in flight, begun if there is none. */
export declare const shipFor: (player: Player, game: ShipGame) => Spaceship;
export declare const countOf: (
  spaceship: Spaceship | null,
  PartType: typeof Part
) => number;
/** Whether the ship has as many of everything as it takes to leave. */
export declare const canFly: (spaceship: Spaceship) => boolean;
/** In percent, how likely the ship is to arrive: each casing it goes without makes it less so. */
export declare const chanceOf: (spaceship: Spaceship) => number;
/** How many turns the ship takes to arrive: longer with fewer engines and thrusters than it has room for. */
export declare const flightTurns: (spaceship: Spaceship) => number;
/**
 * How many turns' ends a ship in flight has still to go, the one it left in among them and the one it's due at the last:
 *  1 at that. Nothing for one that isn't in flight.
 */
export declare const turnsLeft: (
  spaceship: Spaceship,
  { turn }: Pick<Game, 'turn'>
) => number | null;
