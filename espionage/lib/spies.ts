import Stowed from '@civ-clone/base-unit-action-embark/Busy/Stowed';
import { MissionOffer, missionCalled, missionsFor } from './missions';
import { isWatchingFor, pointsEver } from './points';
import { ITransport } from '@civ-clone/core-unit-transport/Transport';
import { Game } from '@civ-clone/core-game';
import { Palace } from '../../buildings/Buildings';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
import { areEnemies } from '../../diplomacy/lib/enemies';
import { capitalOf } from '@civ-clone/base-city-improvement-rules/lib/capitalChanged';
import { defines } from '../../tables/defines';
import { dossiers } from '../Dossier';
import { gather } from './points';
import { guardOf } from './cost';
import { haveOpenBorders } from '../../diplomacy/lib/borders';
import { hasMet } from '../../diplomacy/lib/hasMet';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { remember } from '@civ-clone/base-attitude';
import { stillSince, turnsStill } from '../../unit/lib/stillness';
import { unitEntry } from '../../unit/unitTable';

export const isSpy = (unit: Unit): boolean => unitEntry(unit)?.spy === true;

/** Whose land `unit` is on, if they're somebody to spy on. */
export const hostOf = (unit: Unit, game: Game): Player | null => {
  const holder =
    game.cities.getByTile(unit.tile())?.player() ?? holderOf(unit.tile());

  return holder === null ||
    holder === unit.player() ||
    isBarbarian(holder) ||
    !hasMet(unit.player(), holder, game)
    ? null
    : holder;
};

/** Whether `on` has somebody, or something, to catch spies with where `spy` is. */
const isGuarded = (spy: Unit, on: Player, game: Game): boolean => {
  const city = game.cities.getByTile(spy.tile());

  return (
    (city !== null && city.player() === on && guardOf(city, game) > 0) ||
    game.units
      .getByTile(spy.tile())
      .some(
        (unit) =>
          unit.player() === on &&
          !unit.destroyed() &&
          unitEntry(unit)?.counterSpy === true
      )
  );
};

/** In percent, how likely `spy` is to be caught by `on`, before what it's doing is taken into account. */
export const riskOf = (spy: Unit, on: Player, game: Game): number => {
  const ours = pointsEver(spy.player(), game),
    theirs = pointsEver(on, game),
    isCrowded =
      game.units
        .getByTile(spy.tile())
        .filter((unit) => unit.player() === spy.player() && isSpy(unit))
        .length > 1;

  return Math.min(
    100,
    Math.floor(
      (defines.ESPIONAGE_INTERCEPT_SPENDING_MAX * theirs) /
        Math.max(1, theirs + ours)
    ) +
      (isGuarded(spy, on, game) ? defines.ESPIONAGE_INTERCEPT_COUNTERSPY : 0) +
      (isWatchingFor(on, spy.player(), game)
        ? defines.ESPIONAGE_INTERCEPT_COUNTERESPIONAGE_MISSION
        : 0) +
      (isCrowded || turnsStill(spy, game) === 0
        ? defines.ESPIONAGE_INTERCEPT_RECENT_MISSION
        : 0)
  );
};

/** In percent, how likely it is once `modifier` percent more of it is allowed for. */
export const chanceOfCapture = (
  spy: Unit,
  on: Player,
  modifier: number,
  game: Game
): number =>
  Math.min(100, Math.max(0, (riskOf(spy, on, game) * (100 + modifier)) / 100));

/**
 * `on` may catch `spy`, who's lost if they do, and may be made to say who sent them. Says whether they did.
 *
 * `spy:caught` says who sent them whether or not they gave it away, as their own player's to know: whoever tells `on` of it
 *  has to go by `isNamed`.
 */
export const isCaught = (
  spy: Unit,
  on: Player,
  modifier: number,
  game: Game,
  mission: string | null = null
): boolean => {
  if (game.rng() * 100 >= chanceOfCapture(spy, on, modifier, game)) {
    return false;
  }

  const player = spy.player(),
    tile = spy.tile(),
    isNamed = game.rng() * 100 < defines.ESPIONAGE_SPY_REVEAL_IDENTITY_PERCENT;

  // Nobody at war is surprised by it.
  if (isNamed && !areEnemies(player, on, game)) {
    remember(game, on, player, 'SpyCaught', 1);
  }

  spy.destroy(on);
  game.engine.emit('spy:caught', player, on, tile, isNamed, mission);

  return true;
};

/** Each turn a spy spends on somebody's land they may be found: less likely where they're let in. */
export const lieLow = (spy: Unit, game: Game): void => {
  const on = hostOf(spy, game);

  if (on === null || spy.destroyed() || game.transports.hasUnit(spy)) {
    return;
  }

  isCaught(
    spy,
    on,
    haveOpenBorders(spy.player(), on, game)
      ? defines.ESPIONAGE_SPY_NO_INTRUDE_INTERCEPT_MOD
      : defines.ESPIONAGE_SPY_INTERCEPT_MOD,
    game
  );
};

/** What `spy` could do now: nothing in a turn they've moved in. */
export const offersFor = (spy: Unit, game: Game): MissionOffer[] => {
  const on = isSpy(spy) && !spy.destroyed() ? hostOf(spy, game) : null;

  return on === null || spy.moves().value() < spy.movement().value()
    ? []
    : missionsFor(spy, on, game);
};

/**
 * `spy` carries out `mission`, on `target` where there's more than one thing to, if they aren't caught before, which
 *  leaves what it'd cost unspent. They may be caught after, too, or else are back in their capital. Says whether it was done.
 *
 * `spy:mission` says whose doing it was, which whoever it was done to is never to be told: only `spy:caught` may.
 */
export const carryOut = (
  spy: Unit,
  mission: string,
  target: string | null,
  game: Game
): boolean => {
  const offer = offersFor(spy, game).find(
      (each) => each.mission === mission && each.target === target
    ),
    on = hostOf(spy, game);

  if (offer === undefined || on === null) {
    return false;
  }

  const known = missionCalled(mission)!,
    player = spy.player(),
    tile = spy.tile(),
    city = game.cities.getByTile(tile);

  if (isCaught(spy, on, known.entry.difficultyMod ?? 0, game, mission)) {
    return false;
  }

  known.carryOut({ city, game, on, player, tile }, target);
  game.extension(dossiers).open(player, on).spend(offer.cost);
  game.engine.emit('spy:mission', player, on, tile, mission, target);

  if (
    !isCaught(spy, on, defines.ESPIONAGE_SPY_MISSION_ESCAPE_MOD, game, mission)
  ) {
    const home = capitalOf(player, Palace, game.cityImprovements);

    if (home !== null) {
      // They may have been aboard a ship, as whoever is after Fishing Boats is.
      if (game.transports.hasUnit(spy)) {
        (
          game.transports.getByUnit(spy).transport() as unknown as ITransport
        ).unload(spy);
      }

      // It's for whoever takes them off a ship to have them free to move again.
      if (spy.busy() instanceof Stowed) {
        spy.setBusy();
      }

      spy.setTile(home.tile());
    }

    spy.moves().set(0);
    spy.setActive(false);
    stillSince(spy, game.turn.value() + 1, game);
  }

  return true;
};

/** The points a Great Spy is worth against whoever's city they're in, for which they're used up. */
export const infiltrationOf = (unit: Unit, game: Game): number => {
  const city = game.cities.getByTile(unit.tile());

  return city === null || hostOf(unit, game) !== city.player()
    ? 0
    : unitEntry(unit)?.espionagePoints ?? 0;
};

export const infiltrate = (unit: Unit, game: Game): boolean => {
  const points = infiltrationOf(unit, game);

  if (points === 0 || unit.destroyed()) {
    return false;
  }

  const on = hostOf(unit, game)!,
    player = unit.player(),
    tile = unit.tile();

  gather(player, on, points, game);
  unit.destroy();
  game.engine.emit('spy:infiltrated', player, on, tile, points);

  return true;
};
