import { KnownUnit } from '../../unit/unitTable';
import Advance from '@civ-clone/core-science/Advance';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
import { advanceOf } from '../../science/advanceTable';
import { civilizationOf } from '../../civilizations/civilizationTable';
import { eras } from '../../tables/eras';
import isHuman from '@civ-clone/base-difficulty/lib/isHuman';
import { levelNumbers } from '../../difficulty/level';
import { unitClasses } from '../../tables/unitClasses';
import { unitFor } from '../../unit/lib/training';

const [era] = eras;

/** What `player` knows from the start: what their civilization does, and what the game's level gives everybody, or its computer players. */
export const startingAdvances = (
  player: Player,
  { clients, difficulty }: Pick<Game, 'clients' | 'difficulty'>
): (typeof Advance)[] => {
  const level = levelNumbers(difficulty);

  return [
    ...new Set([
      ...Object.keys(level.freeTechs ?? {}),
      ...(isHuman(player, clients) ? [] : Object.keys(level.aiFreeTechs ?? {})),
      ...Object.keys(civilizationOf(player)?.freeTechs ?? {}),
    ]),
  ].map(advanceOf);
};

/** The best of what `player` knows how to train with no resource to go by, as `worth` has it, if any is worth anything. */
const best = (
  player: Player,
  worth: (known: KnownUnit) => number,
  { playerResearch }: Pick<Game, 'playerResearch'>
): typeof Unit | null => {
  const research = playerResearch.getByPlayer(player);

  return unitClasses
    .map(({ key }) => unitFor(player, key))
    .filter(
      (known): known is KnownUnit =>
        known !== null &&
        known.entry.bonusType === undefined &&
        known.entry.prereqBonuses === undefined &&
        [known.entry.prereqTech, ...(known.entry.techTypes ?? [])].every(
          (key) => key === undefined || research.completed(advanceOf(key))
        )
    )
    .reduce<[typeof Unit | null, number]>(
      ([unit, most], known) =>
        worth(known) > most ? [known.unit, worth(known)] : [unit, most],
      [null, 0]
    )[0];
};

/**
 * Who `player` starts with: Settlers, and some to defend them, to work and to explore, each the best they know of. Computer
 *  players have more of each at the harder levels.
 */
export const startingUnits = (
  player: Player,
  game: Pick<Game, 'clients' | 'difficulty' | 'playerResearch'>
): (typeof Unit)[] => {
  const level = levelNumbers(game.difficulty),
    computer = !isHuman(player, game.clients),
    defender = best(
      player,
      ({ entry }) =>
        entry.cityDefense === undefined
          ? 0
          : (entry.combat ?? 0) * (100 + entry.cityDefense),
      game
    ),
    explorer =
      best(
        player,
        ({ entry }) => (entry.noBadGoodies ? entry.moves : 0),
        game
      ) ?? defender,
    some = (
      UnitType: typeof Unit | null | undefined,
      count: number
    ): (typeof Unit)[] =>
      UnitType ? new Array<typeof Unit>(count).fill(UnitType) : [];

  return [
    ...some(
      unitFor(player, 'Settler')?.unit,
      (era.startingUnitMultiplier ?? 0) +
        (computer ? level.aiStartingUnitMultiplier ?? 0 : 0)
    ),
    ...some(
      defender,
      (era.startingDefenseUnits ?? 0) +
        (computer ? level.aiStartingDefenseUnits ?? 0 : 0)
    ),
    ...some(
      unitFor(player, 'Worker')?.unit,
      (era.startingWorkerUnits ?? 0) +
        (computer ? level.aiStartingWorkerUnits ?? 0 : 0)
    ),
    ...some(
      explorer,
      (era.startingExploreUnits ?? 0) +
        (computer ? level.aiStartingExploreUnits ?? 0 : 0)
    ),
  ];
};

export default startingUnits;
