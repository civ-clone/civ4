import { ApolloProgramme } from '../../Projects';
import City from '@civ-clone/core-city/City';
import Created from '@civ-clone/core-city/Rules/Created';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Lost from '@civ-clone/core-city/Rules/Lost';
import { Palace } from '../../../buildings/Buildings';
import Player from '@civ-clone/core-player/Player';
import ShipLost from '@civ-clone/core-spaceship/Rules/Lost';
import Spaceship from '@civ-clone/core-spaceship/Spaceship';
import { capitalOf } from '@civ-clone/base-city-improvement-rules/lib/capitalChanged';
import { projectsDone } from '../../ProjectRegistry';
import { shipFor } from '../../lib/ship';

/** A ship in flight is lost with its player's capital. One that hasn't left isn't, and another can be begun. */
export const getRules = (game: Game): (Created | Lost | ShipLost)[] => [
  new Lost(
    'civ4-projects:city/lost/ship',
    // Asked before they're given another: one who has no capital now has just lost it.
    new Criterion(
      (city: City, player: Player): boolean =>
        capitalOf(player, Palace, game.cityImprovements) === null
    ),
    new Effect((city: City, player: Player): void => {
      const spaceship = game.spaceships.getActiveByPlayer(player);

      if (spaceship !== null && spaceship.launched() !== false) {
        spaceship.lose();
      }
    })
  ),
  new ShipLost(
    'civ4-projects:spaceship/lost/begin-again',
    new Criterion(
      (spaceship: Spaceship): boolean =>
        game
          .extension(projectsDone)
          .count(ApolloProgramme, spaceship.player()) > 0 &&
        game.cities
          .getByPlayer(spaceship.player())
          .some((city) => !city.destroyed())
    ),
    new Effect((spaceship: Spaceship): void => {
      shipFor(spaceship.player(), game);
    })
  ),
  // Whoever had no city left to begin it in, and has one again.
  new Created(
    'civ4-projects:city/created/begin-again',
    new Criterion(
      (city: City): boolean =>
        game.extension(projectsDone).count(ApolloProgramme, city.player()) > 0
    ),
    new Effect((city: City): void => {
      shipFor(city.player(), game);
    })
  ),
];

export default getRules;
