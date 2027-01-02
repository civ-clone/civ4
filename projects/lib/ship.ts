import { FLIGHT_TURNS, KnownPart, partTable } from '../projectTable';
import { Game } from '@civ-clone/core-game';
import Part from '@civ-clone/core-spaceship/Part';
import PartsLayout from '@civ-clone/base-spaceship/lib/PartsLayout';
import Player from '@civ-clone/core-player/Player';
import Spaceship from '@civ-clone/core-spaceship/Spaceship';

export type ShipGame = Pick<Game, 'rules' | 'spaceships' | 'turn' | 'year'>;

/** The ship `player` is building or has in flight, begun if there is none. */
export const shipFor = (player: Player, game: ShipGame): Spaceship => {
  const existing = game.spaceships.getActiveByPlayer(player);

  if (existing !== null) {
    return existing;
  }

  const spaceship = new Spaceship(
    player,
    new PartsLayout(
      partTable.map(({ item, limit }) => [item, limit]),
      undefined,
      game.rules
    ),
    game.rules,
    game.turn,
    game.year
  );

  game.spaceships.register(spaceship);

  return spaceship;
};

export const countOf = (
  spaceship: Spaceship | null,
  PartType: typeof Part
): number =>
  spaceship?.activeParts().filter((part) => part instanceof PartType).length ??
  0;

const missing = (spaceship: Spaceship, { item, limit }: KnownPart): number =>
  Math.max(0, limit - countOf(spaceship, item));

/** Whether the ship has as many of everything as it takes to leave. */
export const canFly = (spaceship: Spaceship): boolean =>
  partTable.every(({ item, least }) => countOf(spaceship, item) >= least);

/** In percent, how likely the ship is to arrive: each casing it goes without makes it less so. */
export const chanceOf = (spaceship: Spaceship): number =>
  canFly(spaceship)
    ? Math.max(
        0,
        partTable.reduce(
          (chance, known) =>
            chance - missing(spaceship, known) * (known.entry.successRate ?? 0),
          100
        )
      )
    : 0;

/** How many turns the ship takes to arrive: longer with fewer engines and thrusters than it has room for. */
export const flightTurns = (spaceship: Spaceship): number =>
  Math.floor(
    (FLIGHT_TURNS *
      partTable.reduce(
        (percent, known) =>
          percent +
          Math.floor(
            (missing(spaceship, known) *
              (known.entry.victoryDelayPercent ?? 0)) /
              known.limit
          ),
        100
      )) /
      100
  );

/**
 * How many turns' ends a ship in flight has still to go, the one it left in among them and the one it's due at the last:
 *  1 at that. Nothing for one that isn't in flight.
 */
export const turnsLeft = (
  spaceship: Spaceship,
  { turn }: Pick<Game, 'turn'>
): number | null => {
  const launched = spaceship.launched();

  return launched === false || spaceship.successful() !== null
    ? null
    : Math.max(1, launched + flightTurns(spaceship) - turn.value());
};
