// What a computer player sees to for itself each turn: its civics, its state's religion, its rates, who works
//  where, and calling its Workers in from danger. This is ours, not how the original's decide.
import {
  adoptCivics,
  anarchyToAdopt,
  civicsToAdopt,
} from '../../../civics/lib/revolution';
import {
  adoptReligion,
  anarchyToConvert,
  religionsToAdopt,
} from '../../../religion/lib/convert';
import { commerceOf, costOf } from '../../lib/means';
import { Build } from '@civ-clone/core-city-build/Rules/Build';
import BuildWeight from '@civ-clone/base-leader-personality/Rules/Player/BuildWeight';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Food, Production, Trade } from '../../../world/Yields';
import { callIn } from '../../Strategies/Refuge';
import { callOut } from '../../Strategies/Sieges';
import { Gold } from '../../../city/Yields';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Priority from '@civ-clone/core-rule/Priority';
import { Settlers } from '../../../unit/Units';
import { SETTLING_SIZE } from '../../lib/Settling';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Wonder from '@civ-clone/core-wonder/Wonder';
import { civicWorth, standingOf } from '../../lib/civicWorth';
import { anarchyFor, civicsOf } from '../../../civics/lib/civics';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import isHuman from '@civ-clone/base-difficulty/lib/isHuman';
import { knownLeader } from '../../../civilizations/leaderTable';
import { knownReligion } from '../../../religion/religionTable';
import { citiesWith } from '../../../religion/lib/religions';
import { playerReligions } from '../../../religion/PlayerReligion';
import placeWorkers from '@civ-clone/base-city-lifecycle/lib/placeWorkers';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';
import { Research, Tax } from '../../../trade-rate/TradeRates';
import { roomFor } from '../../lib/room';

/** How much better a civic has to be for each turn of Anarchy it takes, and a religion in cities more. */
const FOR_ANARCHY = 3;

/** And how much better with none at all, so that nobody goes to and fro between two as good as each other. */
const FOR_TROUBLE = 2;

/** What a player keeps back, and so much more for each city. */
export const RESERVE = 20;
export const RESERVE_PER_CITY = 5;

/** The food a city with room to grow has to spare each turn, where its tiles have it. */
export const GROWS_WITH = 2;

/** What a point of production is worth beside one of commerce. */
const PRODUCTION = 2;

/** Nobody starts a Wonder with fewer cities than this, before this turn. */
export const CITIES_FOR_WONDERS = 3;
export const WONDERS_ANYWAY = 120;

/** The civics `player` would do best to take up now, if it's worth the Anarchy. */
export const civicsWanted = (player: Player, game: Game): string[] => {
  const now = civicsOf(player, game),
    offered = civicsToAdopt(player, game);

  if (offered.length === 0) {
    return [];
  }

  const standing = standingOf(player, game),
    // What's in force is set beside each of those that could take its place.
    given = new Map(
      now.map((civic) => [
        civic.civicOptionType,
        civicWorth(player, civic, game, standing),
      ])
    ),
    better = Object.values(
      offered
        .map((civic) => ({
          civic,
          gain:
            civicWorth(player, civic, game, standing) -
            (given.get(civic.civicOptionType) ?? 0),
        }))
        .filter(({ gain }) => gain > 0)
        .sort((a, b) => a.gain - b.gain)
        // The last of each kind is the best of it.
        .reduce<{ [option: string]: { key: string; gain: number } }>(
          (best, { civic: { civicOptionType, key }, gain }) => ({
            ...best,
            [civicOptionType]: { key, gain },
          }),
          {}
        )
    ),
    keys = better.map(({ key }) => key),
    gain = better.reduce((total, each) => total + each.gain, 0);

  return keys.length > 0 &&
    gain > FOR_TROUBLE + anarchyToAdopt(player, keys, game) * FOR_ANARCHY
    ? keys
    : [];
};

const chooseReligion = (player: Player, game: Game): void => {
  const offered = religionsToAdopt(player, game),
    favourite = knownLeader(player.civilization()?.leader() ?? null)?.entry
      ?.favoriteReligion,
    worth = (religion: (typeof offered)[number]): number => {
      const known =
        religion === null ? null : knownReligion(religion.religion());

      return known === null
        ? 0
        : citiesWith(known, game, player) *
            (known.entry.key === favourite ? 1.5 : 1);
    },
    [best] = offered
      .filter((religion) => religion !== null)
      .sort((a, b) => worth(b) - worth(a)),
    current = game.extension(playerReligions).getByPlayer(player)?.religion();

  if (
    best &&
    worth(best) >
      (current ? worth(current) + anarchyToConvert(player, game) * 2 : 0)
  ) {
    adoptReligion(player, best, game);
  }
};

/**
 * All of `player`'s commerce goes to learning while there's gold put by for it, and as much as it can once its costs are
 *  paid while there isn't. None goes to culture or to spies.
 */
const setRates = (player: Player, game: Game): void => {
  const rates = game.playerTradeRates.getByPlayer(player),
    commerce = commerceOf(player, game),
    cost = costOf(player, game),
    saved = game.playerTreasuries.getByPlayerAndType(player, Gold).value(),
    kept = RESERVE + RESERVE_PER_CITY * game.cities.getByPlayer(player).length,
    research =
      commerce <= 0 || saved > kept + cost * 3
        ? 100
        : Math.max(0, Math.floor(10 * (1 - cost / commerce)) * 10);

  rates.setAll([
    [Research, research],
    [Tax, 100 - research],
    ...rates
      .all()
      .map((rate) => rate.constructor as typeof Research)
      .filter((Rate) => Rate !== Research && Rate !== (Tax as unknown))
      .map((Rate): [typeof Research, number] => [Rate, 0]),
  ]);
};

/** Puts `city`'s citizens where they do most good for what it needs now. */
export const placeCitizens = (city: City, game: Game): void => {
  const yields = city.yields();

  placeWorkers(
    city,
    {
      foodLeft: reduceYield(yields, Food),
      foodWanted: roomFor(yields) > 0 ? GROWS_WITH : 0,
      judge: (made) => ({
        food: reduceYield(made, Food),
        worth:
          reduceYield(made, Production) * PRODUCTION + reduceYield(made, Trade),
      }),
    },
    game
  );
};

export const getRules = (game: Game): (Build | BuildWeight | TurnStart)[] => {
  const computers = new Criterion(
    (player: Player): boolean =>
      !isBarbarian(player) && !isHuman(player, game.clients)
  );

  return [
    new TurnStart(
      'civ4-computer-player:player/turn-start/rule',
      // Once every city's state is settled for the turn, and a turn of any Anarchy is over (4000): one begun before that
      //  would be over as it began.
      new Priority(4001),
      computers,
      new Effect((player: Player): void => {
        const wanted = civicsWanted(player, game);

        if (wanted.length > 0) {
          adoptCivics(player, wanted, game);
        }

        chooseReligion(player, game);
        callIn(player, game);
        callOut(player, game);

        // Nothing's made in Anarchy to go by, nor to spend.
        if (anarchyFor(player, game) > 0) {
          return;
        }

        setRates(player, game);
        game.cities
          .getByPlayer(player)
          .forEach((city: City): void => placeCitizens(city, game));
      })
    ),

    new BuildWeight(
      'civ4-computer-player:player/build-weight/cities-before-wonders',
      new Criterion(
        (player: Player, item: object): boolean =>
          Object.prototype.isPrototypeOf.call(Wonder, item) &&
          game.turn.value() < WONDERS_ANYWAY &&
          game.cities.getByPlayer(player).length < CITIES_FOR_WONDERS
      ),
      new Effect((): number => 0)
    ),

    // A city doesn't grow while it builds Settlers, so one person alone makes them slowly.
    new Build(
      'civ4-computer-player:city/build/settlers',
      Settlers,
      new Criterion(
        (city: City): boolean => !isHuman(city.player(), game.clients)
      ),
      new Criterion((city: City, item: unknown): boolean => item === Settlers),
      new Effect(
        (city: City): Criterion =>
          new Criterion(
            (): boolean =>
              game.cityGrowth.getByCity(city).size() >= SETTLING_SIZE
          )
      )
    ),
  ];
};

export default getRules;
