import Advance from '@civ-clone/core-science/Advance';
import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import { Game } from '@civ-clone/core-game';
import Negotiation from '@civ-clone/core-diplomacy/Negotiation';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import civilizations from '@civ-clone/base-game-end/lib/civilizations';
import { defines } from '../../tables/defines';
import { advanceTable, knownAdvance } from '../advanceTable';
import { levelNumbers } from '../../difficulty/level';
import { worldSizeOf } from '../../world/lib/worldSize';

/** What a price is read from: the players, whom each has met, what they know, the level and the world. */
export type CostContext = Pick<
  Game,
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
  /** How many of the other civilizations the player has met know it, and how many others there are. */
  knownBy: number;
  others: number;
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
  others,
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
          Math.max(others, 1)
      ) +
      defines.TECH_COST_KNOWN_PREREQ_MODIFIER * ways;

  return Math.max(1, Math.ceil((price * 100) / quicker));
};

/** What `advance` costs `playerResearch`'s player now. */
export const researchCost = (
  advance: typeof Advance,
  playerResearch: PlayerResearch,
  context: CostContext
): number => {
  const player = playerResearch.player(),
    known = knownAdvance(advance),
    // Not whoever an add-on keeps out of the contest, as its city states are.
    others = civilizations(context.players.entries(), context.rules).filter(
      (other) => other !== player
    ),
    knownBy = others.filter(
      (other) =>
        context.playerResearch.getByPlayer(other).completed(advance) &&
        context.interactions
          .getByPlayers(player, other)
          .some(
            (interaction): boolean =>
              interaction instanceof Contact ||
              interaction instanceof Negotiation
          )
    );

  return priceOf({
    cost: known?.cost ?? dearest,
    rates: [
      levelNumbers(context.difficulty).researchPercent,
      worldSizeOf(context.landMasses).researchPercent,
    ],
    knownBy: knownBy.length,
    others: others.length,
    ways: (known?.needsAny ?? []).filter((way) => playerResearch.completed(way))
      .length,
  });
};
