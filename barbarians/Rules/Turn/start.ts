import { Stretch, stretchesOf } from '../../lib/lands';
import { animalFor, raiderFor } from '../../lib/raiders';
import { hasWhatItTakes, isTrained } from '../../../unit/lib/training';
import { isNearAnybody, wildTile } from '../../lib/wildTile';
import City from '@civ-clone/core-city/City';
import { DifficultyEntry } from '../../../tables/difficulties';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { KnownUnit, unitTable } from '../../../unit/unitTable';
import Player from '@civ-clone/core-player/Player';
import Start from '@civ-clone/core-turn-based-game/Rules/Start';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';
import { barbarianPlayer } from '@civ-clone/base-barbarians/lib/barbarianPlayer';
import CanFoundCity from '@civ-clone/core-city/Rules/CanFoundCity';
import civilizations from '@civ-clone/base-game-end/lib/civilizations';
import { createUnit } from '@civ-clone/base-barbarians/lib/spawnUnits';
import { currentWorld } from '../../../world/lib/currentWorld';
import { defines } from '../../../tables/defines';
import { eraIndex } from '../../../science/lib/era';
import { eras } from '../../../tables/eras';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import { isAnimal } from '../../../unit/lib/barbarians';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { levelNumbers } from '../../../difficulty/level';
import { siteWorth } from '../../../world/lib/startTiles';
import { watchedTiles } from '../../lib/watched';

/** The first turn there are any animals, counted from none gone by. */
const FIRST_ANIMALS = 5;

/** How the world stands as a turn begins. */
interface Situation {
  barbarians: Player;
  /** How many cities civilizations have. */
  cities: number;
  civilizations: number;
  elapsed: number;
  era: (typeof eras)[number];
  level: DifficultyEntry;
  stretches: Stretch[];
  watched: Set<Tile>;
  world: World;
}

const unheld = ({ tiles }: Stretch): number =>
  [...tiles].filter((tile) => holderOf(tile) === null).length;

/** What comes to live in each stretch there's room in for more of the barbarians' than it has, at most `share`th of them at once. */
const settle = (
  { barbarians, stretches }: Situation,
  game: Game,
  tilesEach: (stretch: Stretch) => number,
  share: number,
  place: (stretch: Stretch) => [KnownUnit | null, Tile] | null
): void =>
  stretches.forEach((stretch): void => {
    const each = tilesEach(stretch);

    if (each <= 0) {
      return;
    }

    const room =
      Math.floor(unheld(stretch) / each) -
      game.units
        .getByPlayer(barbarians)
        .filter((unit) => !unit.destroyed() && stretch.tiles.has(unit.tile()))
        .length;

    if (room <= 0) {
      return;
    }

    for (let count = Math.floor(room / share) + 1; count > 0; count--) {
      const [known, tile] = place(stretch) ?? [null, null];

      if (known !== null && tile !== null) {
        createUnit(known.unit, barbarians, tile, game.rules);
      }
    }
  });

const bringAnimals = (now: Situation, game: Game): void => {
  if (
    now.era.noAnimals ||
    now.cities < now.civilizations ||
    now.elapsed < FIRST_ANIMALS
  ) {
    return;
  }

  settle(
    now,
    game,
    ({ isWater }) => (isWater ? 0 : now.level.unownedTilesPerGameAnimal),
    5,
    (stretch) => {
      const tile = wildTile(
        now.world,
        stretch,
        defines.MIN_ANIMAL_STARTING_DISTANCE,
        now.watched,
        game
      );

      return tile && [animalFor(tile, game), tile];
    }
  );
};

const bringRaiders = (now: Situation, game: Game): void => {
  settle(
    now,
    game,
    ({ isWater }) =>
      isWater
        ? now.level.unownedWaterTilesPerBarbarianUnit
        : now.level.unownedTilesPerBarbarianUnit,
    4,
    (stretch) => {
      const tile = wildTile(
        now.world,
        stretch,
        defines.MIN_BARBARIAN_STARTING_DISTANCE,
        now.watched,
        game,
        (each) => each.getNeighbours().some((beside) => beside.isLand())
      );

      return tile && [raiderFor(now.barbarians, stretch.isWater, game), tile];
    }
  );

  // And the beasts go, one at a time.
  game.units.getByPlayer(now.barbarians).find(isAnimal)?.destroy();
};

/** Who guards a city the barbarians have founded: the best they have for that, or for anything. */
const guardOf = (city: City, game: Game): KnownUnit | null => {
  const able = unitTable.filter(
      (known) =>
        known.entry.domain === 'Land' &&
        isTrained(known) &&
        hasWhatItTakes(known, city, game)
    ),
    bestAt = (kind: string): KnownUnit | undefined =>
      able
        .filter(({ entry }) => entry.unitAIs?.[kind])
        .map((known): [KnownUnit, number] => [
          known,
          (known.entry.combat ?? 0) * (100 + (known.entry.cityDefense ?? 0)),
        ])
        .sort(([, one], [, other]) => other - one)[0]?.[0];

  return bestAt('CityDefense') ?? bestAt('Attack') ?? null;
};

/** The barbarians found a city now and then, once there are two for each civilization, where nobody's looking. */
const foundCity = (now: Situation, game: Game): void => {
  const {
    barbarianCityCreationProb,
    barbarianCityCreationTurnsElapsed,
    barbarianDefenders,
    unownedTilesPerBarbarianCity,
  } = now.level;

  if (
    now.era.noBarbCities ||
    unownedTilesPerBarbarianCity <= 0 ||
    now.cities < now.civilizations * 2 ||
    now.elapsed < barbarianCityCreationTurnsElapsed ||
    Math.floor(game.rng() * 100) >= barbarianCityCreationProb
  ) {
    return;
  }

  const wanted = Math.floor((now.cities * 5 * barbarianCityCreationProb) / 100),
    have = game.cities.getByPlayer(now.barbarians).length,
    // Keener the fewer they have.
    keen =
      have < wanted ? 100 + Math.floor((300 * (wanted - have)) / wanted) : 100,
    [site] = now.stretches
      .filter(({ isWater }) => !isWater)
      .flatMap((stretch): [Tile, number][] => {
        const there = game.cities.filter(
            (city) => !city.destroyed() && stretch.tiles.has(city.tile())
          ),
          theirs = there.filter((city) => isBarbarian(city.player())).length,
          free = unheld(stretch),
          room =
            free *
            (theirs === there.length ? 3 : 1) *
            (stretch.tiles.size < Math.floor(unownedTilesPerBarbarianCity / 3)
              ? keen / 100
              : 1);

        return theirs >= Math.floor(room / unownedTilesPerBarbarianCity)
          ? []
          : [...stretch.tiles]
              .filter(
                (tile) =>
                  !now.watched.has(tile) &&
                  game.rules
                    .process(CanFoundCity, tile, now.barbarians)
                    .every(Boolean)
              )
              .map((tile): [Tile, number] => [
                tile,
                siteWorth(tile, game) *
                  (keen > 100 ? stretch.tiles.size - free : 1),
              ]);
      })
      // Of those as good as each other, any.
      .map(([tile, worth]): [Tile, number] => [tile, worth + game.rng() * 50])
      .sort(([, one], [, other]) => other - one)
      .filter(
        ([tile]) =>
          !isNearAnybody(
            tile,
            defines.MIN_BARBARIAN_CITY_STARTING_DISTANCE,
            game
          )
      );

  if (site === undefined) {
    return;
  }

  const [tile] = site,
    city = new City(
      now.barbarians,
      tile,
      now.barbarians.civilization().getCityName(),
      game.rules
    ),
    guard = guardOf(city, game),
    village = game.goodyHuts.getByTile(tile);

  // Nobody's left in what was there before.
  if (village !== null) {
    game.goodyHuts.unregister(village);
  }

  for (let count = 0; guard !== null && count < barbarianDefenders; count++) {
    createUnit(guard.unit, now.barbarians, tile, game.rules);
  }
};

/**
 * The land nobody has is never empty. Beasts live there at first, and once the civilizations have spread a little and some
 *  time's gone by the barbarians come in their place, by land and by sea, and found cities of their own.
 */
export const getRules = (game: Game): Start[] => [
  new Start(
    'civ4-barbarians:turn/start',
    new Effect((): void => {
      const world = currentWorld(game.landMasses),
        all = civilizations(game.players.entries(), game.rules);

      if (world === null || all.length === 0) {
        return;
      }

      const // There from the start, as they learn what others do.
        barbarians = barbarianPlayer(game, world),
        now: Situation = {
          barbarians,
          cities: game.cities.filter(
            (city) => !city.destroyed() && !isBarbarian(city.player())
          ).length,
          civilizations: all.length,
          // This all comes at the end of a turn, and only then is that one counted.
          elapsed: Math.max(0, game.turn.value() - 2),
          // That of them all together.
          era: eras[
            Math.floor(
              [...all, barbarians].reduce(
                (total, player) =>
                  total + eraIndex(game.playerResearch.getByPlayer(player)),
                0
              ) /
                (all.length + 1)
            )
          ],
          level: levelNumbers(game.difficulty),
          stretches: stretchesOf(world, game),
          watched: watchedTiles(game),
          world,
        };

      foundCity(now, game);

      if (
        now.era.noBarbUnits ||
        now.cities < Math.floor((now.civilizations * 3) / 2) ||
        now.elapsed < now.level.barbarianCreationTurnsElapsed
      ) {
        bringAnimals(now, game);
      } else {
        bringRaiders(now, game);
      }
    })
  ),
];

export default getRules;
