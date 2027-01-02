import { blastOf, chanceOfStopping, victimsAt } from '../../lib/weapons';
import Detonated from '@civ-clone/base-unit-action-nuclear-attack/Rules/Detonated';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Struck from '../Struck';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { explode } from '../../lib/explode';

/** What comes of a nuclear weapon sent at `tile`: nothing, if one of those it was sent at stops it. */
export const getRules = (game: Game): Detonated[] => [
  new Detonated(
    'civ4-nuclear:unit/detonated',
    new Effect((unit: Unit, tile: Tile): void => {
      const victims = victimsAt(unit, tile, game),
        chance = chanceOfStopping(unit, victims, game);

      if (chance > 0 && Math.floor(game.rng() * 100) < chance) {
        game.engine.emit('unit:nuclear-stopped', unit);

        return;
      }

      game.engine.emit('unit:nuclear-detonation', unit, tile);
      // Who had what there is asked before there's less of it.
      game.rules.process(Struck, unit, tile, victims);
      explode(tile, blastOf(unit) ?? 0, unit.player(), game);
    })
  ),
];

export default getRules;
