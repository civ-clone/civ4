import Available from '@civ-clone/core-tile-improvement/Rules/Available';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import { KnownJob, workerJobs } from '../../unit/workerJobs';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import { heldBy } from '@civ-clone/core-territory/TileOwner';
import { resourceKnownTo } from '../../resources/lib/resourceOn';
import { unitTable } from '../../unit/unitTable';

const jobs = workerJobs.filter(({ build: { key } }) =>
  unitTable.some(
    ({ entry: { builds, domain } }) => domain === 'Sea' && builds?.[key]
  )
);

/** A water worth working, and the job that does it. */
export interface SeaSite {
  job: KnownJob['job'];
  tile: Tile;
}

/** What there is for a player's Work Boats to do, in one game. */
export class SeaWork {
  #game: Game;

  constructor(game: Game) {
    this.#game = game;
  }

  private sitesOf(city: City): SeaSite[] {
    const player = city.player(),
      available = this.#game.rules.get(Available);

    return (heldBy(city) ?? [])
      .filter(
        (tile) =>
          tile.isWater() &&
          this.#game.tileImprovements.getByTile(tile).length === 0 &&
          resourceKnownTo(tile, player, this.#game) !== null
      )
      .flatMap((tile) =>
        jobs
          .filter(
            ({ improvement }) =>
              improvement !== null &&
              available.some((rule) => rule.validate(tile, improvement, player))
          )
          .slice(0, 1)
          .map(({ job }) => ({ job, tile }))
      );
  }

  /** Everything in `player`'s waters they know how to fetch, that nobody has. */
  sites(player: Player): SeaSite[] {
    return this.#game.cities
      .getByPlayer(player)
      .flatMap((city) => this.sitesOf(city));
  }
}

export default SeaWork;
