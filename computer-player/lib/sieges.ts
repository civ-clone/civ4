// The city a computer player is out to take, and who of its soldiers goes: which of its enemies' is nearest, where they
//  gather for it, and when there are enough of them. Ours, not how the original has its armies go about it.
import { Forest, Hill, Jungle } from '../../world/TerrainFeatures';
import { atWarWith, plansOf } from '../../diplomacy/lib/wars';
import { guardsOn, knows } from './guards';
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
import { isAttackerBy } from '@civ-clone/base-strategy-ai/Rules/Attacker';
import { oddsOf } from './odds';
import { unitEntry } from '../../unit/unitTable';
import strength from '@civ-clone/core-unit/strength';

/** The fewest who go for a city that's held. */
export const FEWEST = 3;

/** How many turns they wait for more, once there are as many of them as of those who hold it and one more. */
export const PATIENCE = 12;

/** And how many outside the city, before they give it up and go back for more. */
export const LINGER = 5;

/** And how many turns after they get there they no longer wait for the walls to come down. */
export const BATTERING = 15;

/** How long they look elsewhere first, once they've given a city up. */
export const REST = 20;

/** How much of itself a soldier has left, or it rests first. */
export const FIT = 0.6;

/**
 * Who's going for which city: gathering in `camp`, one of their own, until they're enough, and then to `outside`, next to
 *  it, from where they fall on it together.
 */
export type Siege = {
  /** The turn the first of them got there. */
  arrived: number | null;
  camp: City;
  /** The turn they set out. */
  left: number;
  outside: Tile | null;
  /** When they were last found to be too few: how many they were then, and against how many. */
  short: { turn: number; soldiers: number; others: number } | null;
  /** The turn they began to gather in camp, or the last of them so far got to the city. */
  since: number;
  target: City;
  /** Who of them has got there. */
  there: WeakSet<Unit>;
  /** The turn before which they don't set out again, after they couldn't get there. */
  waits: number;
  /** How many tiles it is from `camp` to `outside`, by the way they go. */
  way: number;
  /** The turn they last fell on the city. */
  stormed: number | null;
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

/** Whether `unit` is one of those who take cities. */
export const isSoldier = (unit: Unit, { rules }: Pick<Game, 'rules'>) =>
  unit instanceof Land &&
  !unit.destroyed() &&
  unit.attack().value() > 0 &&
  isAttackerBy(
    rules,
    unit.constructor as typeof Unit,
    unit.attack().value(),
    unit.defence().value()
  );

/** Who stays to hold `tile` when the rest go: the best at holding it who's no use in a siege, or else the least use in one. */
const keeperOf = (tile: Tile, player: Player, game: Game): Unit | null => {
  const worth = (unit: Unit): number =>
      isSoldier(unit, game)
        ? -unit.attack().value()
        : 1000 + unit.defence().value(),
    [best] = [...guardsOn(tile, player, game)].sort(
      (a, b) => worth(b) - worth(a)
    );

  return best ?? null;
};

const isFit = (unit: Unit, game: Game): boolean => {
  const [left, whole] = unit.hitPoints();

  return isSoldier(unit, game) && left >= whole * FIT;
};

/** Whether `unit` is well enough to go, and can be spared from the city it's in. */
export const canGo = (unit: Unit, game: Game): boolean => {
  if (!isFit(unit, game)) {
    return false;
  }

  if (game.cities.getByTile(unit.tile()) === null) {
    return true;
  }

  const keeper = keeperOf(unit.tile(), unit.player(), game);

  return keeper !== null && keeper !== unit;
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

/** How likely `unit` is to beat whoever of `others` is hardest for it to. */
export const chanceAgainst = (unit: Unit, others: Unit[], game: Game): number =>
  Math.min(
    1,
    ...others.map((other) => {
      const [attack, defence] = strength(unit, other, game.rules);

      return oddsOf(unit, other, attack.value(), defence.value(), game);
    })
  );

/** The soldiers of `player`'s on `tile` that could go on from it. */
export const gatheredOn = (tile: Tile, player: Player, game: Game): Unit[] => {
  const isInCity = game.cities.getByTile(tile) !== null,
    keeper = isInCity ? keeperOf(tile, player, game) : null;

  return isInCity && keeper === null
    ? []
    : game.units
        .getByTile(tile)
        .filter(
          (unit) =>
            unit.player() === player && unit !== keeper && isFit(unit, game)
        );
};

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

/** Whether `soldiers` of `player`'s are enough to take `siege`'s city: one of them is likely to win for each who holds it. */
export const areEnough = (
  soldiers: Unit[],
  siege: Siege,
  player: Player,
  game: Game,
  patience: number = PATIENCE
): boolean => {
  const turn = game.turn.value(),
    others = holding(siege.target.tile(), player, game),
    { short } = siege;

  if (others.length === 0) {
    return soldiers.length > 0;
  }

  // Each of them asks, and it's no small sum: no fewer than were too few this turn will do.
  if (
    soldiers.length < FEWEST ||
    (short?.turn === turn &&
      soldiers.length <= short.soldiers &&
      others.length >= short.others)
  ) {
    return false;
  }

  const isEnough =
    (soldiers.length > others.length && turn - siege.since >= patience) ||
    soldiers.reduce(
      (total, unit) => total + chanceAgainst(unit, others, game),
      0
    ) >= others.length;

  siege.short = isEnough
    ? null
    : { turn, soldiers: soldiers.length, others: others.length };

  return isEnough;
};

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
      .filter(
        (tile) =>
          ways.has(tile) &&
          game.cities.getByTile(tile) === null &&
          holding(tile, player, game).length === 0
      )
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
    kept = targets.find(([city]) => city === known?.target),
    chosen =
      kept !== undefined && isRested(kept)
        ? kept
        : targets.find(isRested) ?? kept ?? targets[0];

  if (chosen === undefined) {
    sieges.set(player, { siege: null, turn, givenUp });

    return null;
  }

  const [target, camp] = chosen,
    siege: Siege =
      known !== null && chosen === kept && known.camp === camp
        ? known
        : {
            arrived: null,
            camp,
            left: turn,
            outside: null,
            short: null,
            since: turn,
            stormed: null,
            target,
            there: new WeakSet(),
            waits: turn,
            way: 0,
          };

  sieges.set(player, { siege, turn, givenUp });

  return siege;
};

/** They set out for `outside`, `way` tiles off. */
export const setOut = (
  siege: Siege,
  [outside, way]: [Tile, number],
  game: Game
): void => {
  siege.arrived = null;
  siege.left = siege.since = game.turn.value();
  siege.outside = outside;
  siege.short = null;
  siege.there = new WeakSet();
  siege.way = way;
};

/** `unit` is beside the city: what they wait for, they wait for from when the last of them got there. */
export const arrive = (siege: Siege, unit: Unit, game: Game): void => {
  if (siege.there.has(unit)) {
    return;
  }

  siege.there.add(unit);
  siege.since = game.turn.value();
  siege.arrived ??= siege.since;
};

/** They go back for more, or for another city if there's one they haven't lately given up. */
export const giveUp = (siege: Siege, player: Player, game: Game): void => {
  const turn = game.turn.value();

  siege.outside = null;
  siege.stormed = null;
  siege.since = turn;

  // The way is no better for there being more of them.
  if (siege.arrived === null) {
    siege.waits = turn + REST;
  }

  sieges.get(player)?.givenUp.set(siege.target, turn);
};

/** Whether they've been longer on the way, or at the city, than they ever should be. */
export const isOverlong = (
  { arrived, left, way }: Siege,
  game: Game
): boolean =>
  arrived === null
    ? game.turn.value() - left > LINGER * 2 + 2 * way
    : game.turn.value() - arrived > BATTERING + LINGER * 2 + way;

/** Whether nobody else has come for so long that nobody will: the slowest take about twice as long as the quickest. */
export const isForlorn = ({ since, way }: Siege, game: Game): boolean =>
  game.turn.value() - since > LINGER * 2 + Math.ceil(way / 2);

/** Whether `player` is already at war with who holds `siege`'s city, rather than only getting ready to be. */
export const isOpen = (
  { target }: Siege,
  player: Player,
  game: Game
): boolean => foesOf(player, game).includes(target.player());

/** Whether those who build `UnitType` want it for a siege, rather than to hold what they have. */
export const isSoldierType = (
  UnitType: typeof Unit,
  { rules }: Pick<Game, 'rules'>
): boolean => {
  const { combat = 0, domain } = unitEntry(UnitType) ?? {};

  return (
    domain === 'Land' &&
    combat > 0 &&
    isAttackerBy(rules, UnitType, combat, combat)
  );
};

/** How many soldiers `player` wants for the siege it's about: as many again as hold the city, and some over. */
export const soldiersWanted = (player: Player, game: Game): number => {
  const siege = siegeOf(player, game);

  return siege === null
    ? 0
    : FEWEST +
        Math.ceil(holding(siege.target.tile(), player, game).length * 1.5);
};

/** And how many it has that could walk there, hurt or not, or is training. */
export const soldiersOf = (player: Player, game: Game): number => {
  const siege = siegeOf(player, game),
    walks = siege && walkableFrom(siege.camp.tile(), game),
    walksTo = (tile: Tile): boolean => walks === null || walks.has(tile);

  return (
    game.units
      .getByPlayer(player)
      .filter(
        (unit) =>
          isSoldier(unit, game) &&
          walksTo(unit.tile()) &&
          (game.cities.getByTile(unit.tile()) === null ||
            keeperOf(unit.tile(), player, game) !== unit)
      ).length +
    game.cities.getByPlayer(player).filter((city) => {
      const Item = game.cityBuilds
        .getByCity(city)
        .building()
        ?.item() as unknown;

      return (
        typeof Item === 'function' &&
        Object.prototype.isPrototypeOf.call(Unit, Item) &&
        isSoldierType(Item as typeof Unit, game) &&
        walksTo(city.tile())
      );
    }).length
  );
};
