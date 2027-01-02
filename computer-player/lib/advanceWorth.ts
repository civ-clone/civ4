import Advance from '@civ-clone/core-science/Advance';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { builds } from '../../tables/builds';
import { buildingTable } from '../../buildings/buildingTable';
import { Tradable, hasDeals, knowsTrading } from '../../diplomacy/lib/trading';
import { areEnemies } from '../../diplomacy/lib/enemies';
import { civilizations } from '@civ-clone/base-game-end/lib/civilizations';
import { eras, knownAdvance } from '../../science/advanceTable';
import { foundedAs } from '../../religion/lib/religions';
import { hasMet } from '../../diplomacy/lib/hasMet';
import { knownLeader } from '../../civilizations/leaderTable';
import { partTable, projectTable } from '../../projects/projectTable';
import { religionTable } from '../../religion/religionTable';
import { unitTable } from '../../unit/unitTable';

/** What a leader makes of an advance that gives a little of everything. */
const USUAL = 2;

/** What something to do to the land is worth, and a religion nobody has founded. */
const LAND = 5,
  RELIGION = 3;

/** What being able to trade something is worth, for each player there is to trade it with. */
const TRADES: Partial<Record<Tradable, number>> = {
    goldTrading: 0.5,
    mapTrading: 0.25,
    openBordersTrading: 0.75,
    techTrading: 1.5,
  },
  /** The most of those players that count. */
  MOST_PARTNERS = 4;

/** What an advance that costs so much is worth is halved for one at four times that. */
const USUAL_COST = 60;

/** How many of each thing each advance brings. */
const brings = new Map<string, number>();

[
  ...unitTable.map(({ entry }) => entry.prereqTech),
  ...buildingTable.map(({ entry }) => entry.prereqTech),
  ...[...projectTable, ...partTable].map(({ entry }) => entry.techPrereq),
].forEach((key): void => {
  if (key !== undefined) {
    brings.set(key, (brings.get(key) ?? 0) + 1);
  }
});

const forLand = new Set(
  builds
    .filter(({ improvementType }) => improvementType !== undefined)
    .map(({ prereqTech }) => prereqTech)
);

/**
 * How keen `player` is to learn `AdvanceType` next: by what the table says it's good for and what their leader cares
 *  about, what it brings, whom it lets them trade with, and, above all at first, whether their Workers have something new to do with it. Less for
 *  what costs more. Ours, not how the original's decide.
 */
export const advanceWorth = (
  AdvanceType: typeof Advance,
  player: Player,
  game: Game
): number => {
  const known = knownAdvance(AdvanceType);

  if (known === undefined) {
    return 0;
  }

  const { cost, entry } = known,
    likes =
      knownLeader(player.civilization()?.leader() ?? null)?.entry?.flavors ??
      {},
    suits = Object.entries(entry.flavors).reduce(
      (total, [flavor, amount]) =>
        total + (amount * (1 + (likes[flavor] ?? 0) / 5)) / 10,
      0
    ),
    religion = religionTable.find(
      ({ entry: { techPrereq } }) => techPrereq === entry.key
    ),
    partners = civilizations(game.players.entries(), game.rules).filter(
      (other) =>
        other !== player &&
        hasMet(player, other, game) &&
        !areEnemies(player, other, game)
    ),
    // One of the two knowing is enough, so it brings nobody who knows already, and nothing where the player does.
    newPartners = (what: Tradable): number =>
      knowsTrading(player, what, game)
        ? 0
        : Math.min(
            MOST_PARTNERS,
            partners.filter((other) => !knowsTrading(other, what, game)).length
          ),
    trades = (Object.entries(TRADES) as [Tradable, number][])
      .filter(
        ([what]) =>
          entry[what] === true &&
          // Borders are opened in any game, but for the rest it takes somewhere to trade it.
          (what === 'openBordersTrading' || hasDeals(game))
      )
      .reduce((total, [what, worth]) => total + worth * newPartners(what), 0),
    early = eras.indexOf(entry.era as (typeof eras)[number]) === 0 ? 2 : 1;

  return (
    ((USUAL +
      suits +
      trades +
      Math.min(3, brings.get(entry.key) ?? 0) / 2 +
      (forLand.has(entry.key) ? LAND * early : 0) +
      (religion !== undefined && foundedAs(religion, game) === null
        ? RELIGION * ((likes.Religion ?? 0) > 0 ? 2 : 0.5)
        : 0)) *
      2) /
    Math.sqrt(Math.max(1, cost / USUAL_COST))
  );
};

/** How much more of a scholar's an advance is than a soldier's. */
export const learningWorth = (AdvanceType: typeof Advance): number => {
  const flavors = knownAdvance(AdvanceType)?.entry.flavors ?? {};

  return ((flavors.Science ?? 0) - (flavors.Military ?? 0)) / 5;
};
