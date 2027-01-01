import Advance from '@civ-clone/core-science/Advance';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import civilizations from '@civ-clone/base-game-end/lib/civilizations';
import { defines } from '../../tables/defines';
import { advanceTable, knownAdvance } from '../advanceTable';
import { hasMet } from '../../diplomacy/lib/hasMet';
import { levelOf } from '../../difficulty/level';
import { worldSizeOf } from '../../world/lib/worldSize';

/** What a price is read from: the players, whom each has met, what they know, the level and the world. */
export type CostContext = Pick<
  Game,
  | 'clients'
  | 'difficulty'
  | 'interactions'
  | 'landMasses'
  | 'playerResearch'
  | 'players'
  | 'rules'
>;

/** What an advance the table doesn't have costs, one an add-on brings say: as much as the dearest. */
const dearest = Math.max(...advanceTable.map(({ cost }) => cost));

/** The numbers an advance's price is worked out from. */
export type CostTerms = {
  /** The advance's own cost. */
  cost: number;
  /** The level's and the world size's rates, in percent. */
  rates: number[];
  /** How many civilizations the player has met know it, of how many there are, the player's own among them. */
  knownBy: number;
  civilizations: number;
  /** How many of the advances that each would do to lead to it the player knows. */
  ways: number;
};

/**
 * The price in beakers. The more of the others know it, and the more ways the player has to it, the quicker it's
 *  learnt: the game adds that to each turn's research, and it comes off the price here, which is as many turns. So the
 *  price shown is what's left to find, and what each city brings is a whole number.
 */
export const priceOf = ({
  cost,
  rates,
  knownBy,
  civilizations,
  ways,
}: CostTerms): number => {
  const price = rates.reduce(
      (price, rate) => Math.floor((price * rate) / 100),
      cost
    ),
    quicker =
      100 +
      Math.floor(
        (defines.TECH_COST_TOTAL_KNOWN_TEAM_MODIFIER * knownBy) /
          Math.max(civilizations, 1)
      ) +
      defines.TECH_COST_KNOWN_PREREQ_MODIFIER * ways;

  return Math.max(1, Math.ceil((price * 100) / quicker));
};

const ratesFor = (player: Player, context: CostContext): number[] => [
  levelOf(player, context.difficulty, context.clients).researchPercent,
  worldSizeOf(context.landMasses).researchPercent,
];

/** What `advance` would cost `player` with nobody and nothing to help them to it. */
export const listPrice = (
  advance: typeof Advance,
  player: Player,
  context: CostContext
): number =>
  priceOf({
    cost: knownAdvance(advance)?.cost ?? dearest,
    rates: ratesFor(player, context),
    knownBy: 0,
    civilizations: 1,
    ways: 0,
  });

/** What `advance` costs `playerResearch`'s player now. */
export const researchCost = (
  advance: typeof Advance,
  playerResearch: PlayerResearch,
  context: CostContext
): number => {
  const player = playerResearch.player(),
    known = knownAdvance(advance),
    // Not whoever an add-on keeps out of the contest, as its city states are.
    counted = civilizations(context.players.entries(), context.rules),
    knownBy = counted.filter(
      (other) =>
        // One learnt again and again is never known, only had so many of.
        !(advance as typeof Advance & { repeatable?: boolean }).repeatable &&
        other !== player &&
        context.playerResearch.getByPlayer(other).completed(advance) &&
        hasMet(player, other, context)
    );

  return priceOf({
    cost: known?.cost ?? dearest,
    rates: ratesFor(player, context),
    knownBy: knownBy.length,
    civilizations: counted.length,
    ways: (known?.needsAny ?? []).filter((way) => playerResearch.completed(way))
      .length,
  });
};
