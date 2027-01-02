// The city a computer player is out to take, and who of its soldiers goes: which of its enemies' is nearest, where they
//  gather for it, and when there are enough of them. Ours, not how the original has its armies go about it.
import { Forest, Hill, Jungle } from '../../world/TerrainFeatures';
import { atWarWith, plansOf } from '../../diplomacy/lib/wars';
import {
  GUARDS_TO_SETTLE,
  guardsOn,
  knows,
  sendsFounders,
  threatsTo,
} from './guards';
import { areEnemies } from '../../diplomacy/lib/enemies';
import { canDefend } from '../../unit/lib/battle';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import { Land } from '../../unit/Types';
import { Mountains } from '../../world/Terrains';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { apart } from '../../world/lib/apart';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { isSeenBy } from '@civ-clone/base-unit-seen/lib/seen';
import { assaultOdds } from './assault';
import { cityDefence } from '../../culture/lib/defence';
import { unitEntry } from '../../unit/unitTable';

/** The fewest who go for a city that's held. */
export const FEWEST = 3;

/** How many turns they gather for a city before they look for another to go for. */
export const GATHERING = 30;

/**
 * And how many outside the city, once the walls are down and all of them are there, before they fall on it with no more
 *  than an even chance. After twice as many they go back for more.
 */
export const LINGER = 5;

/** How many turns they wait there for the walls to come down, and for the slowest to get there with what brings them down. */
export const BATTERING = 15;

/** How long they look elsewhere first, or wait in camp, once they've given a city up. */
export const REST = 20;

/** How much of itself a soldier has left, or it rests first. */
export const FIT = 0.6;

/** How likely all of them together are to take a city, before they set out for it or fall on it. */
export const LIKELY = 0.75;

/** And once they've waited there, or the assault has begun. */
export const EVEN = 0.5;

/** The chance at which one of them goes on by itself with an assault that has begun. */
export const FAIR_CHANCE = 0.3;

/**
 * Who's going for which city: gathering in `camp`, one of their own, until they're enough, and then to `outside`, next to
 *  it, from where they fall on it together.
 */
export type Siege = {
  /** Those who have set out. Whoever's trained meanwhile gathers in camp, and follows only with others. */
  army: Set<Unit>;
  /** The turn the first of them got there. */
  arrived: number | null;
  camp: City;
  /** The turn by which the last who followed them should be there. */
  expected: number | null;
  /** When those in camp were last found to be too few: how many they were then. */
  judged: { turn: number; soldiers: number } | null;
  /** The turn they set out. */
  left: number;
  /** The turn they last saw to what they do at the city, which is for all of them at once. */
  looked: number | null;
  /** The turn there was nothing left to wait for: the walls were down, or as good as, and all of them there. */
  open: number | null;
  outside: Tile | null;
  /** The turn they began to gather in camp. */
  since: number;
  /** The turn they last fell on the city. */
  stormed: number | null;
  target: City;
  /** The turn before which they don't set out again. */
  waits: number;
  /** How many of them set out. */
  strong: number;
  /** How many tiles it is from `camp` to `outside`, by the way they go. */
  way: number;
};

const far = (from: City | Tile, to: City | Tile): number => {
  const [a, b] = [from, to].map((at) => (at instanceof City ? at.tile() : at));

  return apart(a, b).distance;
};

// What's in hand and not a fact of the game, so it isn't saved: after a load they gather again. Having none is kept for
//  the turn too, as each soldier and each city asks.
const sieges = new WeakMap<
  Player,
  { siege: Siege | null; turn: number; givenUp: WeakMap<City, number> }
>();

const isWalkable = (tile: Tile): boolean =>
  tile.isLand() && !(tile.terrain() instanceof Mountains);

// By any of its tiles, the land there is to walk over from it, found once a turn.
const walks = new WeakMap<
  object,
  { turn: number; byTile: Map<Tile, Set<Tile>> }
>();

/** Everywhere that can be walked to from `start`, whoever is in the way. */
export const walkableFrom = (start: Tile, game: Game): Set<Tile> => {
  const turn = game.turn.value();
  let known = walks.get(game.turn);

  if (known === undefined || known.turn !== turn) {
    known = { turn, byTile: new Map() };
    walks.set(game.turn, known);
  }

  const reached = known.byTile.get(start) ?? new Set<Tile>([start]);

  if (!known.byTile.has(start)) {
    // A set is walked through to what's added as it goes.
    reached.forEach((tile) => {
      known!.byTile.set(tile, reached);
      tile
        .getNeighbours()
        .filter(isWalkable)
        .forEach((next) => reached.add(next));
    });
  }

  return reached;
};

/**
 * Whether `UnitType` is one of those who take cities: it's meant for attacking, if for other things too, as Axemen are, and
 *  not first of all for holding a city. More than `Attacker` has, which is for who attacks by themselves.
 */
export const isSoldierType = (UnitType: typeof Unit): boolean => {
  const {
    combat = 0,
    defaultUnitAI,
    domain,
    noCapture,
    unitAIs,
  } = unitEntry(UnitType) ?? {};

  return (
    domain === 'Land' &&
    combat > 0 &&
    noCapture !== true &&
    defaultUnitAI !== 'CityDefense' &&
    Boolean(unitAIs?.Attack || unitAIs?.AttackCity)
  );
};

/** Whether `unit` is one of them. */
export const isSoldier = (unit: Unit): boolean =>
  unit instanceof Land &&
  !unit.destroyed() &&
  unit.attack().value() > 0 &&
  isSoldierType(unit.constructor as typeof Unit);

/**
 * Who stays to hold `tile` when the rest go: the best at holding it who are no use in a siege, and then the least use in
 *  one. Always somebody, and one more to go with whoever's off to found a city, and enough of them to be as strong as
 *  `threat`.
 */
const keepersOf = (
  tile: Tile,
  player: Player,
  game: Game,
  threat = 0
): Unit[] => {
  const worth = (unit: Unit): number =>
      isSoldier(unit) ? -unit.attack().value() : 1000 + unit.defence().value(),
    keepers: Unit[] = [],
    city = game.cities.getByTile(tile),
    least = city !== null && sendsFounders(city, game) ? GUARDS_TO_SETTLE : 1;
  let held = 0;

  for (const guard of [...guardsOn(tile, player, game)].sort(
    (a, b) => worth(b) - worth(a)
  )) {
    if (keepers.length >= least && held >= threat) {
      break;
    }

    keepers.push(guard);
    held += guard.defence().value();
  }

  return keepers;
};

/** How strong all the enemies out near `tile` are: those in a city of their own are there to hold that. */
const threatNear = (tile: Tile, player: Player, game: Game): number =>
  threatsTo(tile, player, game)
    .filter((unit) => game.cities.getByTile(unit.tile()) === null)
    .reduce((total, unit) => total + unit.attack().value(), 0);

const isFit = (unit: Unit, game: Game): boolean => {
  const [left, whole] = unit.hitPoints();

  return isSoldier(unit) && left >= whole * FIT;
};

/** Whether `unit` is well enough to go, and can be spared from the city it's in. */
export const canGo = (unit: Unit, game: Game): boolean => {
  if (!isFit(unit, game)) {
    return false;
  }

  if (game.cities.getByTile(unit.tile()) === null) {
    return true;
  }

  const [tile, player] = [unit.tile(), unit.player()],
    keepers = keepersOf(tile, player, game, threatNear(tile, player, game));

  return keepers.length > 0 && !keepers.includes(unit);
};

/** Those who hold `tile` against `player`. */
export const holding = (tile: Tile, player: Player, game: Game): Unit[] =>
  game.units
    .getByTile(tile)
    .filter(
      (unit) => !unit.destroyed() && unit.player() !== player && canDefend(unit)
    );

/** Whoever `player` can see on `tile` and is free to attack: nobody, if anybody there is at peace with them. */
export const foesOn = (tile: Tile, player: Player, game: Game): Unit[] => {
  const others = holding(tile, player, game).filter((unit) =>
    isSeenBy(unit, player, game.rules)
  );

  return others.every((unit) => areEnemies(unit.player(), player, game))
    ? others
    : [];
};

/** The soldiers of `player`'s on `tile` that could go on from it. */
export const gatheredOn = (tile: Tile, player: Player, game: Game): Unit[] => {
  const isInCity = game.cities.getByTile(tile) !== null,
    keepers = isInCity
      ? keepersOf(tile, player, game, threatNear(tile, player, game))
      : [];

  return isInCity && keepers.length === 0
    ? []
    : game.units
        .getByTile(tile)
        .filter(
          (unit) =>
            unit.player() === player &&
            !keepers.includes(unit) &&
            isFit(unit, game)
        );
};

/** Whether `unit` is out beside `target`, and not in a city of its own there. */
export const isBeside = (unit: Unit, target: City, game: Game): boolean =>
  target.tile().isNeighbourOf(unit.tile()) &&
  game.cities.getByTile(unit.tile()) === null;

/** And all of those beside `target`, wherever they came up to it. */
export const gatheredAround = (
  target: City,
  player: Player,
  game: Game
): Unit[] =>
  target
    .tile()
    .getNeighbours()
    .filter((tile) => game.cities.getByTile(tile) === null)
    .flatMap((tile) => gatheredOn(tile, player, game));

/** Whether `unit` can bring walls down. */
export const isBattery = (unit: Unit): boolean =>
  isBatteryType(unit.constructor as typeof Unit);

/** What a city may still add to its defence, in percent, once its walls have been brought down far enough. */
const LOW_WALLS = 10;

/** Whether `target`'s walls still add much to its defence. */
export const hasWalls = (target: City, game: Game): boolean =>
  cityDefence(target, true, game) > LOW_WALLS;

/**
 * Whether `soldiers` of `player`'s are as likely as `chance` to take `target` between them: with its walls down first, if
 *  `isBattered` and there's somebody with them to do it.
 */
export const areEnough = (
  soldiers: Unit[],
  target: City,
  player: Player,
  game: Game,
  chance: number,
  isBattered = false
): boolean =>
  assaultOdds(
    soldiers,
    holding(target.tile(), player, game),
    target,
    isBattered && hasWalls(target, game) && soldiers.some(isBattery)
      ? 1 - LOW_WALLS / cityDefence(target, true, game)
      : 0,
    game
  ) >= chance;

/** Whether those gathered in camp are enough to set out. Each of them asks, and it's no small sum: no fewer than were too few this turn will do. */
export const canSetOut = (
  siege: Siege,
  player: Player,
  game: Game
): boolean => {
  const turn = game.turn.value(),
    { judged, target, waits } = siege,
    soldiers = gatheredOn(siege.camp.tile(), player, game);

  if (
    turn < waits ||
    !isOpen(siege, player, game) ||
    (judged?.turn === turn && soldiers.length <= judged.soldiers) ||
    (soldiers.length < FEWEST &&
      holding(target.tile(), player, game).length > 0)
  ) {
    return false;
  }

  const isEnough = areEnough(soldiers, target, player, game, LIKELY, true);

  siege.judged = isEnough ? null : { turn, soldiers: soldiers.length };

  return isEnough;
};

/** Whether `player` could gather on `tile`: nobody else is on it, whether or not they could hold it. */
export const isFree = (tile: Tile, player: Player, game: Game): boolean =>
  game.cities.getByTile(tile) === null &&
  game.units
    .getByTile(tile)
    .every((unit) => unit.destroyed() || unit.player() === player);

/** How many tiles it is to everywhere that can be walked to from `start`, but through `around`. */
const waysFrom = (start: Tile, around: Tile): Map<Tile, number> => {
  const ways = new Map<Tile, number>([[start, 0]]);

  // A map is walked through to what's added as it goes.
  ways.forEach((way, tile) =>
    tile
      .getNeighbours()
      .filter((next) => next !== around && !ways.has(next) && isWalkable(next))
      .forEach((next) => ways.set(next, way + 1))
  );

  return ways;
};

/**
 * Where beside `target` to gather, and how far it is there: on a hill or in a wood if there is one, and as near to `from`
 *  as may be, by the way there is to go.
 */
export const outsideOf = (
  target: City,
  from: Tile,
  player: Player,
  game: Game
): [outside: Tile, way: number] | null => {
  const ways = waysFrom(from, target.tile()),
    worth = (tile: Tile): number =>
      (game.terrainFeatures
        .getByTerrain(tile.terrain())
        .some((feature) =>
          [Hill, Forest, Jungle].some((Type) => feature instanceof Type)
        )
        ? 2
        : 0) - ways.get(tile)!,
    [best] = target
      .tile()
      .getNeighbours()
      .filter((tile) => ways.has(tile) && isFree(tile, player, game))
      .sort((a, b) => worth(b) - worth(a));

  return best === undefined ? null : [best, ways.get(best)!];
};

/** Whom `player` is fighting, the Barbarians among them. */
const foesOf = (player: Player, game: Game): Player[] => [
  ...atWarWith(player, game),
  ...game.players
    .entries()
    .filter((other) => other !== player && isBarbarian(other)),
];

/** The cities it could go for, each with the city of its own to gather in, nearest first. */
const targetsOf = (player: Player, game: Game): [City, City][] => {
  const foes = new Set([
      ...foesOf(player, game),
      ...plansOf(player, game).map((plan) => plan.against()),
    ]),
    ours = game.cities.getByPlayer(player);

  return [...foes]
    .flatMap((foe) => game.cities.getByPlayer(foe))
    .filter((city) => !city.destroyed() && knows(player, city.tile(), game))
    .flatMap((city) => {
      const [camp] = ours
        .filter((own) => walkableFrom(own.tile(), game).has(city.tile()))
        .sort((a, b) => far(a, city) - far(b, city));

      return camp === undefined ? [] : [[city, camp] as [City, City]];
    })
    .sort(([a, campA], [b, campB]) => far(a, campA) - far(b, campB));
};

/** The siege `player` is about, or null: looked at again each turn, and kept to while it can be. */
export const siegeOf = (player: Player, game: Game): Siege | null => {
  const turn = game.turn.value(),
    last = sieges.get(player),
    known = last?.siege ?? null;

  if (
    last?.turn === turn &&
    (known === null ||
      (!known.target.destroyed() &&
        known.target.player() !== player &&
        !known.camp.destroyed() &&
        known.camp.player() === player))
  ) {
    return known;
  }

  const givenUp = last?.givenUp ?? new WeakMap<City, number>(),
    targets = targetsOf(player, game),
    isRested = ([city]: [City, City]): boolean =>
      turn - (givenUp.get(city) ?? -Infinity) >= REST,
    kept = targets.find(([city]) => city === known?.target);

  // They've gathered long enough for what they're no match for.
  if (
    kept !== undefined &&
    known!.outside === null &&
    turn - known!.since >= GATHERING
  ) {
    givenUp.set(known!.target, turn);
    known!.since = turn;
  }

  const chosen =
    kept !== undefined && (isRested(kept) || known!.outside !== null)
      ? kept
      : targets.find(isRested) ?? kept ?? targets[0];

  if (chosen === undefined) {
    sieges.set(player, { siege: null, turn, givenUp });

    return null;
  }

  const [target, camp] = chosen,
    siege: Siege =
      known !== null && chosen === kept
        ? known
        : {
            army: new Set(),
            arrived: null,
            camp,
            expected: null,
            judged: null,
            left: turn,
            looked: null,
            open: null,
            outside: null,
            since: turn,
            stormed: null,
            strong: 0,
            target,
            waits: turn,
            way: 0,
          };

  // Founded or taken since, or the last one lost: it's nothing to those who are on their way.
  siege.camp = camp;

  // Only once there's a war can they be too few for it.
  if (!isOpen(siege, player, game)) {
    siege.since = turn;
  }

  sieges.set(player, { siege, turn, givenUp });

  return siege;
};

/** Whether `unit` is for the siege its player is about: a soldier, on the same land, whom nobody else needs. */
export const isForSiege = (unit: Unit, game: Game): boolean => {
  if (!isSoldier(unit)) {
    return false;
  }

  const siege = siegeOf(unit.player(), game);

  return (
    siege !== null &&
    walkableFrom(siege.camp.tile(), game).has(unit.tile()) &&
    canGo(unit, game)
  );
};

/** All those gathered in camp set out for `outside`, `way` tiles off. */
export const setOut = (
  siege: Siege,
  [outside, way]: [Tile, number],
  player: Player,
  game: Game
): void => {
  siege.army = new Set(gatheredOn(siege.camp.tile(), player, game));
  siege.strong = siege.army.size;
  siege.arrived = null;
  siege.expected = null;
  siege.judged = null;
  siege.left = game.turn.value();
  siege.looked = null;
  siege.open = null;
  siege.outside = outside;
  siege.stormed = null;
  siege.way = way;
};

/** Those who set out and can still fight. */
export const armyOf = ({ army }: Siege, game: Game): Unit[] =>
  [...army].filter((unit) => isFit(unit, game));

/** They go back for more, or for another city if there's one they haven't lately given up. */
export const giveUp = (siege: Siege, player: Player, game: Game): void => {
  const turn = game.turn.value();

  siege.army = new Set();
  siege.outside = null;
  siege.since = turn;
  siege.waits = turn + REST;
  sieges.get(player)?.givenUp.set(siege.target, turn);
};

/** How much longer than the quickest of them the slowest may take. */
const behind = ({ way }: Siege): number => Math.ceil(way / 2);

/** Whether there's nothing left to wait for at the city: `isBattered` is whether its walls are down. */
export const isReady = (
  siege: Siege,
  isBattered: boolean,
  game: Game
): boolean => {
  const waited = game.turn.value() - siege.arrived!,
    army = armyOf(siege, game);

  return (
    (isBattered ||
      waited >= BATTERING + behind(siege) ||
      !army.some(isBattery)) &&
    (waited >= LINGER * 2 + behind(siege) ||
      army.every((unit) => isBeside(unit, siege.target, game)))
  );
};

/** Whether nothing will come of it: none of them is left, or too few on the way, they can't get there, or they're too few now that they have. */
export const isHopeless = (siege: Siege, game: Game): boolean => {
  const turn = game.turn.value(),
    { arrived, expected, left, open, stormed, way } = siege,
    strong = armyOf(siege, game).length;

  return (
    strong === 0 ||
    (arrived === null
      ? strong * 2 < siege.strong || turn - left > LINGER * 2 + 2 * way
      : open === null
      ? // Whoever got there is gone again, and the rest can't.
        turn - left > LINGER * 2 + 2 * way + BATTERING + behind(siege)
      : turn - Math.max(open, stormed ?? open, expected ?? open) > LINGER * 2)
  );
};

/** Whether `player` is already at war with who holds `siege`'s city, rather than only getting ready to be. */
export const isOpen = (
  { target }: Siege,
  player: Player,
  game: Game
): boolean => foesOf(player, game).includes(target.player());

/** How many soldiers `player` wants for the siege it's about: as many again as hold the city, and some over, or more where those weren't enough. */
export const soldiersWanted = (player: Player, game: Game): number => {
  const siege = siegeOf(player, game);

  if (siege === null) {
    return 0;
  }

  const others = holding(siege.target.tile(), player, game).length;

  return Math.max(
    FEWEST + Math.ceil(others * 1.5),
    Math.min((siege.judged?.soldiers ?? 0) + 2, FEWEST + others * 4)
  );
};

/** The kinds of those it has that could walk there, hurt or not, or is training, one for each. */
const kindsOf = (player: Player, game: Game): (typeof Unit)[] => {
  const siege = siegeOf(player, game),
    walks = siege && walkableFrom(siege.camp.tile(), game),
    walksTo = (tile: Tile): boolean => walks === null || walks.has(tile);

  return [
    ...game.units
      .getByPlayer(player)
      .filter(
        (unit) =>
          isSoldier(unit) &&
          walksTo(unit.tile()) &&
          (game.cities.getByTile(unit.tile()) === null ||
            !keepersOf(unit.tile(), player, game).includes(unit))
      )
      .map((unit) => unit.constructor as typeof Unit),
    ...game.cities
      .getByPlayer(player)
      .filter((city) => walksTo(city.tile()))
      .map((city) => game.cityBuilds.getByCity(city).building()?.item())
      .filter(
        (Item: unknown): Item is typeof Unit =>
          typeof Item === 'function' &&
          Object.prototype.isPrototypeOf.call(Unit, Item) &&
          isSoldierType(Item as typeof Unit)
      ),
  ];
};

/** And how many it has. */
export const soldiersOf = (player: Player, game: Game): number =>
  kindsOf(player, game).length;

/** Whether `UnitType` brings walls down. */
export const isBatteryType = (UnitType: typeof Unit): boolean =>
  (unitEntry(UnitType)?.bombardRate ?? 0) > 0;

/** How many siege engines there are to be for each of the soldiers it wants. */
const ENGINES = 1 / 4;

/** Whether those it has are short of what brings walls down, and what wears down many at once. */
export const wantsEngines = (player: Player, game: Game): boolean => {
  const siege = siegeOf(player, game);

  return (
    siege !== null &&
    (hasWalls(siege.target, game) ||
      holding(siege.target.tile(), player, game).length > 1) &&
    kindsOf(player, game).filter(isBatteryType).length <
      Math.ceil(soldiersWanted(player, game) * ENGINES)
  );
};
