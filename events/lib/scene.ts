import { added } from '../../city/lib/causes';
import { buildingsIn, countOf } from '../../buildings/lib/buildings';
import { heldBy, holderOf } from '@civ-clone/core-territory/TileOwner';
import {
  knownImprovement,
  knownRoute,
} from '../../improvements/improvementTable';
import { religionsIn, stateReligionOf } from '../../religion/lib/religions';
import { resourceKnownTo, resourceOn } from '../../resources/lib/resourceOn';
import City from '@civ-clone/core-city/City';
import { EventTriggerEntry } from '../../tables/eventTriggers';
import { Game } from '@civ-clone/core-game';
import { Gold } from '../../city/Yields';
import Player from '@civ-clone/core-player/Player';
import { Scene } from '../Happening';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { advanceOf } from '../../science/advanceTable';
import { apart } from '../../world/lib/apart';
import { areEnemies } from '../../diplomacy/lib/enemies';
import { civicsOf } from '../../civics/lib/civics';
import { civilizations } from '@civ-clone/base-game-end/lib/civilizations';
import { currentWorld } from '../../world/lib/currentWorld';
import { growingOn } from '../../improvements/lib/canHave';
import { hasMet } from '../../diplomacy/lib/hasMet';
import { healthOf } from '../../health/lib/health';
import isHuman from '@civ-clone/base-difficulty/lib/isHuman';
import { isHill, isPeak } from '../../world/lib/onTile';
import { moodOf } from '../../happiness/lib/mood';
import { terrainEntry } from '../../world/terrainTable';
import { unitEntry } from '../../unit/unitTable';

// How the original has it, so that as many of each happen, and to whom they would.

export const oneOf = <T>(all: T[], game: Pick<Game, 'rng'>): T | null =>
  all[Math.floor(game.rng() * all.length)] ?? null;

/** Those of `all` that `valueOf` says are worth the most, leaving out those it says nothing of. */
const bestOf = <T>(all: T[], valueOf: (each: T) => number | null): T[] => {
  const valued = all
      .map((each): [T, number | null] => [each, valueOf(each)])
      .filter((each): each is [T, number] => each[1] !== null),
    most = Math.max(...valued.map(([, value]) => value));

  return valued.filter(([, value]) => value === most).map(([each]) => each);
};

const nearest = (to: Tile, cities: City[]): City | null =>
  [...cities].sort(
    (one, other) =>
      apart(to, one.tile()).distance - apart(to, other.tile()).distance
  )[0] ?? null;

const sizeOf = (city: City, game: Game): number =>
  game.cityGrowth.getByCity(city).size();

// What the original numbers the lie of the land as.
const lies: ((tile: Tile, game: Game) => boolean)[] = [
  (tile) => isPeak(tile),
  (tile, game) => tile.isLand() && isHill(tile, game.terrainFeatures),
  (tile, game) =>
    tile.isLand() && !isPeak(tile) && !isHill(tile, game.terrainFeatures),
  (tile) => tile.isWater(),
];

/** Whether `event` happens somewhere in particular. */
export const isSomewhere = (event: EventTriggerEntry): boolean =>
  (event.numPlotsRequired ?? 0) > 0 &&
  (event.plotType !== undefined ||
    [
      event.featuresRequired,
      event.terrainsRequired,
      event.improvementsRequired,
      event.bonusesRequired,
      event.routesRequired,
    ].some((required) => required !== undefined) ||
    (event.unitsOnPlot === true && event.unitsRequired !== undefined));

/** What `unit` counts for in who an event happens to, where it could, or nothing. */
const unitValue = (
  unit: Unit,
  event: EventTriggerEntry,
  from: Tile | null
): number | null => {
  const { numUnits = 0, unitDamagedWeight = 0, unitDistanceWeight = 0 } = event;

  return numUnits <= 0 ||
    unit.destroyed() ||
    (event.unitsRequired !== undefined &&
      !event.unitsRequired.includes(unitEntry(unit)?.class ?? '')) ||
    (unitDamagedWeight > 0 && unit.damage() === 0)
    ? null
    : unit.damage() * unitDamagedWeight +
        (from === null
          ? 0
          : apart(unit.tile(), from).distance * unitDistanceWeight);
};

const mayHappenOn = (
  tile: Tile,
  event: EventTriggerEntry,
  player: Player,
  game: Game
): boolean => {
  const has = (
      required: string[] | undefined,
      there: () => (string | undefined)[]
    ): boolean =>
      required === undefined ||
      there().some((key) => key !== undefined && required.includes(key)),
    built = () => game.tileImprovements.getByTile(tile);

  return (
    (!event.ownPlot || holderOf(tile) === player) &&
    (event.plotType === undefined || lies[event.plotType](tile, game)) &&
    has(event.terrainsRequired, () => [terrainEntry(tile.terrain())?.key]) &&
    has(event.featuresRequired, () => [growingOn(game, tile)?.key]) &&
    has(event.improvementsRequired, () =>
      built().map((each) => knownImprovement(each)?.entry.key)
    ) &&
    has(event.bonusesRequired, () => [
      (event.ownPlot
        ? resourceKnownTo(tile, player, game)
        : resourceOn(tile, game.terrainFeatures)
      )?.entry.key,
    ]) &&
    (event.routesRequired === undefined ||
      (game.cities.getByTile(tile) === null &&
        has(event.routesRequired, () =>
          built().map((each) => knownRoute(each)?.entry.key)
        ))) &&
    (!event.unitsOnPlot ||
      game.units
        .getByTile(tile)
        .some(
          (unit) =>
            unit.player() === player && unitValue(unit, event, tile) !== null
        ))
  );
};

/** What `city` counts for in where an event happens, where it could, or nothing. */
const cityValue = (
  city: City,
  event: EventTriggerEntry,
  game: Game
): number | null => {
  const {
      angry = 0,
      buildingsRequired,
      cityFoodWeight = 0,
      maxPopulation,
      minPopulation = 0,
      numBuildings = 0,
      numReligions = 0,
      religionsRequired,
      stateReligion,
      unhealthy = 0,
    } = event,
    size = sizeOf(city, game),
    religions = religionsIn(city, game),
    food = game.cityGrowth.getByCity(city).progress().value(),
    // Above nothing it has to want for so much at least, and below it to have as much to spare.
    wants = (amount: number, spare: () => number): boolean =>
      amount === 0 || (amount > 0 ? -spare() >= amount : spare() >= -amount);

  return (numBuildings > 0 &&
    buildingsRequired !== undefined &&
    !buildingsIn(city, game).some(({ kind }) =>
      buildingsRequired.includes(kind.key)
    )) ||
    religions.length < numReligions ||
    (numReligions > 0 &&
      religionsRequired !== undefined &&
      !religions.some(
        (known) =>
          religionsRequired.includes(known.entry.key) &&
          (!stateReligion || known === stateReligionOf(city.player(), game))
      )) ||
    size < minPopulation ||
    size > (maxPopulation ?? Infinity) ||
    (cityFoodWeight > 0 && food === 0) ||
    !wants(angry, () => added(moodOf(city, game))) ||
    !wants(unhealthy, () => added(healthOf(city, game)))
    ? null
    : food * cityFoodWeight;
};

const cityFor = (
  player: Player,
  event: EventTriggerEntry,
  game: Game
): City | null =>
  oneOf(
    bestOf(game.cities.getByPlayer(player), (city) =>
      cityValue(city, event, game)
    ),
    game
  );

/** Whether `player` as a whole has what an event that doesn't happen to one city needs of them. */
const hasEnough = (
  player: Player,
  event: EventTriggerEntry,
  game: Game
): boolean => {
  const cities = game.cities.getByPlayer(player),
    people = cities.reduce((total, city) => total + sizeOf(city, game), 0),
    religions = new Set(
      cities.flatMap((city) =>
        religionsIn(city, game).map(({ entry }) => entry.key)
      )
    );

  return (
    (event.buildingsRequired === undefined ||
      buildingCount(player, event, game) >= (event.numBuildings ?? 0)) &&
    (event.religionsRequired === undefined
      ? religions.size
      : event.religionsRequired.filter((key) => religions.has(key)).length) >=
      (event.numReligions ?? 0) &&
    people >= (event.minPopulation ?? 0) &&
    people <= (event.maxPopulation ?? Infinity)
  );
};

const buildingCount = (
  player: Player,
  { buildingsRequired = [] }: EventTriggerEntry,
  game: Game
): number =>
  buildingsRequired.reduce(
    (total, key) => total + countOf(player, key, game),
    0
  );

/** How much of `player`'s land is beside `other`'s. */
const sharedBorder = (player: Player, other: Player, game: Game): number =>
  game.cities
    .getByPlayer(player)
    .flatMap((city) => heldBy(city) ?? [])
    .filter(
      (tile) =>
        tile.isLand() &&
        tile.getNeighbours().some((beside) => holderOf(beside) === other)
    ).length;

/** Whether an event that happens to `player` could be to do with `other`. */
const mayInvolve = (
  other: Player,
  player: Player,
  event: EventTriggerEntry,
  religion: string | null,
  game: Game
): boolean =>
  other !== player &&
  hasMet(other, player, game) &&
  areEnemies(other, player, game) === (event.otherPlayerWar ?? false) &&
  (event.otherPlayerHasTech === undefined ||
    game.playerResearch
      .getByPlayer(other)
      .completed(advanceOf(event.otherPlayerHasTech))) &&
  (event.otherPlayerShareBorders === undefined ||
    sharedBorder(other, player, game) >= event.otherPlayerShareBorders) &&
  (!event.otherPlayerHasReligion ||
    religion === null ||
    (event.stateReligion
      ? stateReligionOf(other, game)?.entry.key === religion
      : game.cities
          .getByPlayer(other)
          .some((city) =>
            religionsIn(city, game).some(({ entry }) => entry.key === religion)
          )));

/** The religion an event is about: that of `player`'s state, or any they have, in `city` where it's there that it happens. */
const religionFor = (
  player: Player,
  city: City | null,
  event: EventTriggerEntry,
  game: Game
): string | null => {
  const there = new Set(
    (city === null ? game.cities.getByPlayer(player) : [city]).flatMap((each) =>
      religionsIn(each, game)
    )
  );

  return (
    oneOf(
      [...there].filter(
        (known) =>
          (event.religionsRequired?.includes(known.entry.key) ?? true) &&
          (!event.stateReligion || known === stateReligionOf(player, game))
      ),
      game
    )?.entry.key ?? null
  );
};

/** Where `event` could happen to `player` and what it would be about, or nothing where it couldn't. */
export const sceneFor = (
  player: Player,
  event: EventTriggerEntry,
  game: Game
): Scene | null => {
  const scene: Scene = {
      building: null,
      city: event.pickCity ? cityFor(player, event, game) : null,
      other: null,
      otherCity: null,
      religion: null,
      tile: null,
      unit: null,
    },
    needs = (...found: (object | string | null)[]): boolean =>
      found.every((each) => each !== null);

  if (event.pickCity ? !needs(scene.city) : !hasEnough(player, event, game)) {
    return null;
  }

  if (isSomewhere(event)) {
    const tiles =
      scene.city === null
        ? // Theirs are all their cities', or as much as anybody else's anywhere.
          event.ownPlot
          ? game.cities
              .getByPlayer(player)
              .flatMap((city) => heldBy(city) ?? [])
          : currentWorld(game.landMasses)?.entries() ?? []
        : scene.city
            .tiles()
            .entries()
            .filter((tile) => tile !== scene.city!.tile());

    scene.tile = oneOf(
      tiles.filter((tile) => mayHappenOn(tile, event, player, game)),
      game
    );

    if (!needs(scene.tile)) {
      return null;
    }

    scene.city ??= nearest(scene.tile!, game.cities.getByPlayer(player));
  }

  if (event.pickReligion) {
    scene.religion = religionFor(player, scene.city, event, game);

    if (!needs(scene.religion)) {
      return null;
    }
  }

  if ((event.numBuildings ?? 0) > 0 && scene.city !== null) {
    scene.building =
      oneOf(
        buildingsIn(scene.city, game).filter(({ kind }) =>
          event.buildingsRequired?.includes(kind.key)
        ),
        game
      )?.kind.key ?? null;

    if (!needs(scene.building)) {
      return null;
    }
  }

  if ((event.numUnits ?? 0) > 0) {
    const from = scene.tile ?? scene.city?.tile() ?? null;

    scene.unit = oneOf(
      bestOf(
        [...game.units.getByPlayer(player)].filter(
          (unit) =>
            !event.unitsOnPlot || mayHappenOn(unit.tile(), event, player, game)
        ),
        (unit) => unitValue(unit, event, from)
      ),
      game
    );

    if (!needs(scene.unit)) {
      return null;
    }
  }

  scene.tile ??= scene.city?.tile() ?? scene.unit?.tile() ?? null;

  if (
    event.numBuildingsGlobal !== undefined &&
    civilizations(game.players.entries(), game.rules).reduce(
      (total, each) => total + buildingCount(each, event, game),
      0
    ) < event.numBuildingsGlobal
  ) {
    return null;
  }

  if (event.pickPlayer) {
    const involved = oneOf(
      civilizations(game.players.entries(), game.rules)
        .filter((other) =>
          mayInvolve(other, player, event, scene.religion, game)
        )
        .map((other): [Player, City | null] => [
          other,
          !event.pickOtherPlayerCity
            ? null
            : scene.city !== null
            ? nearest(scene.city.tile(), game.cities.getByPlayer(other))
            : cityFor(other, event, game),
        ])
        .filter(([, city]) => !event.pickOtherPlayerCity || city !== null),
      game
    );

    if (involved === null) {
      return null;
    }

    [scene.other, scene.otherCity] = involved;
  }

  return scene;
};

/** Whether `event` is one that could come up for `player` as they are, before anything's known of where. */
const couldCome = (
  player: Player,
  event: EventTriggerEntry,
  game: Game
): boolean => {
  const research = game.playerResearch.getByPlayer(player),
    knows = (key: string): boolean => research.completed(advanceOf(key));

  return (
    !(event.obsoleteTechs ?? []).some(knows) &&
    (event.orPrereqs?.some(knows) ?? true) &&
    (event.andPrereqs ?? []).every(knows) &&
    (event.civic === undefined ||
      civicsOf(player, game).some(({ key }) => key === event.civic)) &&
    (event.minTreasury === undefined ||
      game.playerTreasuries.getByPlayerAndType(player, Gold).value() >=
        event.minTreasury) &&
    (!event.singlePlayer ||
      game.players.filter((each) => isHuman(each, game.clients)).length < 2)
  );
};

/** How likely `event` is to be what happens to `player`, beside the others that could: 0 if it can't. */
export const chanceOf = (
  player: Player,
  event: EventTriggerEntry,
  game: Game
): number =>
  (event.weight ?? 0) <= 0 || !couldCome(player, event, game)
    ? 0
    : event.weight! *
      (event.probabilityBuildingMultiply && (event.numBuildings ?? 0) > 0
        ? buildingCount(player, event, game)
        : 1);

/** Whether `event` may go on happening to `player` in `city`. */
export const mayGoOn = (
  player: Player,
  event: EventTriggerEntry,
  city: City | null,
  game: Game
): boolean =>
  couldCome(player, event, game) &&
  (city === null ||
    (!city.destroyed() &&
      city.player() === player &&
      cityValue(city, event, game) !== null));
