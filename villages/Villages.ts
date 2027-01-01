import Action from '@civ-clone/core-goody-hut/Action';
import { Game } from '@civ-clone/core-game';
import { GoodyEntry } from '../tables/goodies';
import GoodyHut from '@civ-clone/core-goody-hut/GoodyHut';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import World from '@civ-clone/core-world/World';
import { apart } from '../world/lib/apart';
import { barbarianPlayer } from '@civ-clone/base-barbarians/lib/barbarianPlayer';
import { createUnit } from '@civ-clone/base-barbarians/lib/spawnUnits';
import {
  experienceDependencies,
  gainExperience,
} from '@civ-clone/base-unit-experience/experience';
import { isPeak } from '../world/lib/onTile';
import { unitFor } from '../unit/lib/training';

export { Advance } from '@civ-clone/base-goody-hut-advance/Advance';
export { Gold } from '@civ-clone/base-goody-hut-gold/Gold';
export { Nomads } from '@civ-clone/base-goody-hut-nomads/Nomads';

/** What a village comes to, as the table has it. */
class VillageOutcome extends Action {
  static readonly transient = ['_entry', '_game'];
  protected _entry: GoodyEntry;
  protected _game: Game;

  constructor(goodyHut: GoodyHut, unit: Unit, entry: GoodyEntry, game: Game) {
    super(goodyHut, unit);

    this._entry = entry;
    this._game = game;
  }
}

/** The villagers tell of somewhere not far off. */
export class VillageMap extends VillageOutcome {
  perform(): void {
    const { rng } = this._game,
      { mapOffset = 0, mapProb = 0, mapRange = 0 } = this._entry,
      from = this.goodyHut().tile(),
      known = this._game.playerWorlds.getByPlayer(this.unit().player()),
      // Somewhere nobody of theirs has been, the further off the better.
      [about] = from
        .getSurroundingArea(mapOffset)
        .entries()
        .filter((tile) => !known.includes(tile))
        .map((tile): [Tile, number] => [
          tile,
          rng() * apart(from, tile).distance,
        ])
        .reduce<[Tile, number]>(
          (best, next) => (next[1] > best[1] ? next : best),
          [from, 0]
        );

    known.register(
      ...about
        .getSurroundingArea(mapRange)
        .entries()
        .filter(
          (tile) =>
            apart(about, tile).distance <= mapRange &&
            rng() * 100 < mapProb &&
            !known.includes(tile)
        )
    );
  }
}

/** The villagers teach the unit to fight. */
export class VillageLesson extends VillageOutcome {
  perform(): void {
    gainExperience(
      this.unit(),
      this._entry.experience ?? 0,
      'event',
      experienceDependencies(this._game),
      { modified: false }
    );
  }
}

/** The villagers tend to the unit. */
export class VillageHealing extends VillageOutcome {
  perform(): void {
    this.unit().setDamage(
      Math.max(0, this.unit().damage() - (this._entry.healing ?? 0))
    );
  }
}

/** The villagers fight: some of them come out on each side, and never fewer than so many where there's room. */
export class VillageAmbush extends VillageOutcome {
  perform(): void {
    const { rng, rules, units } = this._game,
      {
        barbarianClass = '',
        barbarianUnitProb = 0,
        minBarbarians = 0,
      } = this._entry,
      tile = this.goodyHut().tile(),
      barbarians = barbarianPlayer(this._game, tile.map() as World),
      kind = unitFor(barbarians, barbarianClass),
      come = (to: Tile): Unit => createUnit(kind!.unit, barbarians, to, rules),
      room = (): Tile[] =>
        tile
          .getNeighbours()
          .filter(
            (beside) =>
              beside.isLand() &&
              !isPeak(beside) &&
              this._game.cities.getByTile(beside) === null &&
              units.getByTile(beside).length === 0
          );

    if (kind === null) {
      return;
    }

    const count = room()
      .filter(() => rng() * 100 < barbarianUnitProb)
      .map(come).length;

    room()
      .slice(0, Math.max(0, minBarbarians - count))
      .forEach(come);
  }
}
