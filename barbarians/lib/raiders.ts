import { KnownUnit, unitTable } from '../../unit/unitTable';
import { featureEntry, terrainEntry } from '../../world/terrainTable';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import { advanceOf } from '../../science/advanceTable';
import { bonuses } from '../../tables/bonuses';
import { isTrained, unitFor } from '../../unit/lib/training';

/** How much likelier those made for attacking are to come than the rest, where chance goes up to a thousand. */
const ATTACKER = 200;

/** The one of `units` that chance favours, with a lead for those that `lead` gives one. */
const drawn = (
  units: KnownUnit[],
  rng: () => number,
  lead: (known: KnownUnit) => number = () => 0
): KnownUnit | null =>
  units.reduce<[KnownUnit | null, number]>(
    ([best, most], known) => {
      const value = Math.floor(rng() * 1000) + 1 + lead(known);

      return value > most ? [known, value] : [best, most];
    },
    [null, 0]
  )[0];

/** Which beast lives on `tile`, by what grows there or, where nothing does, by the ground. */
export const animalFor = (
  tile: Tile,
  { rng, terrainFeatures }: Pick<Game, 'rng' | 'terrainFeatures'>
): KnownUnit | null => {
  const growing = terrainFeatures
      .getByTerrain(tile.terrain())
      .map(featureEntry)
      .find((entry) => entry !== null),
    ground = terrainEntry(tile.terrain())?.key ?? '';

  return drawn(
    unitTable.filter(
      ({ entry }) =>
        entry.animal &&
        (growing
          ? entry.featureNatives?.[growing.key]
          : entry.terrainNatives?.[ground])
    ),
    rng
  );
};

/** Who comes over land, or over water, by what `barbarians` know: resources they only need to know how to come by. */
export const raiderFor = (
  barbarians: Player,
  isWater: boolean,
  { playerResearch, rng }: Pick<Game, 'playerResearch' | 'rng'>
): KnownUnit | null => {
  const research = playerResearch.getByPlayer(barbarians),
    knows = (advance: string | undefined): boolean =>
      advance === undefined || research.completed(advanceOf(advance)),
    comesBy = (resource: string): boolean =>
      knows(bonuses.find(({ key }) => key === resource)?.techCityTrade),
    kind = isWater ? 'Sea' : 'Land';

  return drawn(
    unitTable.filter((known) => {
      const { entry } = known;

      return (
        entry.domain === kind &&
        (entry.combat ?? 0) > 0 &&
        !entry.onlyDefensive &&
        isTrained(known) &&
        unitFor(barbarians, entry.class) === known &&
        [entry.prereqTech, ...(entry.techTypes ?? [])].every(knows) &&
        (entry.bonusType === undefined || comesBy(entry.bonusType)) &&
        (entry.prereqBonuses === undefined || entry.prereqBonuses.some(comesBy))
      );
    }),
    rng,
    ({ entry }) =>
      entry.unitAIs?.[isWater ? 'AttackSea' : 'Attack'] ? ATTACKER : 0
  );
};
