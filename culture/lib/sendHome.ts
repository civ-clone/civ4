import { Fortified } from '@civ-clone/library-unit/UnitImprovements';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
import { Air, Land } from '../../unit/Types';
import { apart } from '../../world/lib/apart';
import { areEnemies } from '../../diplomacy/lib/enemies';
import { isByWater } from '../../world/lib/isByWater';
import { isGuest, isUnseen } from '../../unit/lib/guests';
import { landPartnerOn } from '../../unit/lib/territory';
import { withdrawal } from '@civ-clone/base-territory/withdraw';

export type SendHomeGame = Pick<
  Game,
  | 'cities'
  | 'engine'
  | 'goodyHuts'
  | 'interactions'
  | 'landMasses'
  | 'rules'
  | 'transports'
  | 'unitImprovements'
  | 'units'
>;

/** Puts `units` off the land they're on, and returns those there was somewhere for. */
export const sendOff = (units: Unit[], game: SendHomeGame): Unit[] =>
  withdrawal(game, {
    distance: (from, to) => apart(from, to).distance,
    isByLand: (unit) => unit instanceof Land,
    isByAir: (unit) => unit instanceof Air,
    // Nobody knows of a spy, so none keeps anybody off.
    mayShare: (_, other) => isUnseen(other),
    // Nobody is sent to open a village.
    isSafe: (_, tile) => game.goodyHuts.getByTile(tile) === null,
    isPort: (city) => isByWater(city.tile()),
    leaving: (unit) =>
      game.unitImprovements
        .getByUnit(unit)
        .filter((improvement) => improvement instanceof Fortified)
        .forEach((improvement) =>
          game.unitImprovements.unregister(improvement)
        ),
  }).withdraw(units);

/** The same of whoever is in a city that's somebody else's now, who can't stay: those there's nowhere for are lost. */
export const turnOut = (units: Unit[], game: SendHomeGame): void => {
  // Nobody knows of a spy, to turn them out.
  const found = units.filter((unit) => !isUnseen(unit)),
    from = new Map(found.map((unit) => [unit, unit.tile()]));

  sendOff(found, game);
  found
    .filter(
      (unit) =>
        !unit.destroyed() &&
        unit.tile() === from.get(unit) &&
        !game.transports.hasUnit(unit)
    )
    .forEach((unit) => unit.destroy());
};

/** Whoever finds themselves on the land of somebody they're at peace with, who hasn't let them in, goes from it. So do an enemy's guests from their city. */
export const sendHome = (game: SendHomeGame): void => {
  const leaving = new Map<Player, Map<Player, Unit[]>>();

  game.units
    .filter((unit) => !unit.destroyed() && !game.transports.hasUnit(unit))
    .forEach((unit): void => {
      const city = game.cities.getByTile(unit.tile()),
        holder =
          city !== null &&
          isGuest(unit, game) &&
          !isUnseen(unit) &&
          areEnemies(unit.player(), city.player(), game)
            ? city.player()
            : landPartnerOn(unit, unit.tile(), game);

      if (holder === null) {
        return;
      }

      const theirs = leaving.get(unit.player()) ?? new Map<Player, Unit[]>();

      theirs.set(holder, [...(theirs.get(holder) ?? []), unit]);
      leaving.set(unit.player(), theirs);
    });

  leaving.forEach((from, player) =>
    from.forEach((units, holder): void => {
      const gone = sendOff(units, game);

      if (gone.length > 0) {
        game.engine.emit('units:withdrawn', player, holder, gone);
      }
    })
  );
};

export default sendHome;
