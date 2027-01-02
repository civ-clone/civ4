import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { explode } from '../../lib/explode';
import { knownBuilding } from '../../../buildings/buildingTable';

/** How far about its city a plant that blows up lays waste. */
const MELTDOWN = 1;

/** A Nuclear Plant may blow up, if hardly ever. The city loses it, and all else that it might to a nuclear weapon. */
export const getRules = (game: Game): TurnStart[] => [
  new TurnStart(
    'civ4-nuclear:player/turn-start/meltdown',
    new Effect((player: Player): void =>
      game.cities.getByPlayer(player).forEach((city) => {
        const plant = game.cityImprovements.getByCity(city).find((building) => {
          const odds = knownBuilding(building)?.entry.nukeExplosionRand ?? 0;

          return odds > 0 && Math.floor(game.rng() * odds) === 0;
        });

        if (plant === undefined) {
          return;
        }

        plant.destroy();
        game.engine.emit('city:nuclear-meltdown', city);
        explode(city.tile(), MELTDOWN, null, game);
      })
    )
  ),
];

export default getRules;
