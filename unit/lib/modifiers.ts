import { hillDefence, landDefence } from '../../world/lib/defence';
import { isAnimal, isBarbarianUnit } from './barbarians';
import { isHill, riverBetween } from '../../world/lib/onTile';
import Air from '@civ-clone/base-unit-type-air/Air';
import { Game } from '@civ-clone/core-game';
import Land from '@civ-clone/base-unit-type-land/Land';
import { PromotionEntry } from '../../tables/promotions';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { UnitEntry } from '../../tables/units';
import { defines } from '../../tables/defines';
import { cityDefence } from '../../culture/lib/defence';
import { builtDefence, isCityTo } from '../../improvements/lib/fort';
import { featureEntry } from '../../world/terrainTable';
import { isHuman } from '@civ-clone/base-difficulty/lib/isHuman';
import { levelNumbers } from '../../difficulty/level';
import { promotionEntriesOf } from '../../promotions/promotionTable';
import { turnsStill } from './stillness';
import { unitEntry } from '../unitTable';

export type CombatGame = Pick<
  Game,
  | 'cities'
  | 'cityImprovements'
  | 'clients'
  | 'difficulty'
  | 'extension'
  | 'playerResearch'
  | 'strategyNotes'
  | 'terrainFeatures'
  | 'tileImprovements'
  | 'turn'
  | 'unitImprovements'
>;

/** Something that helps or hinders in a battle, by name, in percent. */
export type Modifier = [name: string, percent: number];

type NumberIn<Entry> = {
  [key in keyof Entry]-?: Exclude<Entry[key], undefined> extends number
    ? key
    : never;
}[keyof Entry];
type NumbersIn<Entry> = {
  [key in keyof Entry]-?: Exclude<Entry[key], undefined> extends {
    [name: string]: number;
  }
    ? key
    : never;
}[keyof Entry];

const sum = (amounts: (number | undefined)[]): number =>
  amounts.reduce<number>((total, amount) => total + (amount ?? 0), 0);

/** What `unit`'s promotions add up to of `of`. */
export const promoted = (
  unit: Unit,
  of: NumberIn<PromotionEntry>,
  game: Pick<Game, 'unitImprovements'>
): number =>
  sum(promotionEntriesOf(unit, game).map((entry) => entry[of] as number));

/** The same of `of`, for `name`. */
const promotedFor = (
  unit: Unit,
  of: NumbersIn<PromotionEntry>,
  name: string | undefined,
  game: Pick<Game, 'unitImprovements'>
): number =>
  name === undefined
    ? 0
    : sum(
        promotionEntriesOf(unit, game).map(
          (entry) =>
            (entry[of] as { [name: string]: number } | undefined)?.[name]
        )
      );

/** Whether any of `unit`'s promotions has `of`. */
export const isPromoted = (
  unit: Unit,
  of:
    | 'alwaysHeal'
    | 'amphib'
    | 'blitz'
    | 'enemyRoute'
    | 'immuneToFirstStrikes'
    | 'river',
  game: Pick<Game, 'unitImprovements'>
): boolean => promotionEntriesOf(unit, game).some((entry) => entry[of]);

/** What `unit` has of its own for `of`, and from its promotions. */
export const ownAndPromoted = (
  unit: Unit,
  of: 'cityAttack' | 'cityDefense' | 'hillsDefense' | 'firstStrikes',
  game: Pick<Game, 'unitImprovements'>
): number =>
  (unitEntry(unit)?.[of] ?? 0) +
  promoted(unit, of === 'firstStrikes' ? 'firstStrikesChange' : of, game);

const growingOn = (tile: Tile, game: CombatGame): string | undefined =>
    game.terrainFeatures
      .getByTerrain(tile.terrain())
      .map((feature) => featureEntry(feature)?.key)
      .find((key) => key !== undefined),
  domainOf = (entry: UnitEntry | null): string | undefined => entry?.domain,
  // Against a kind of unit, both by what it is and by what it fights as.
  against = (
    unit: Unit,
    other: Unit,
    classes: 'unitClassAttackMods' | 'unitClassDefenseMods',
    game: CombatGame
  ): Modifier[] => {
    const entry = unitEntry(unit),
      theirs = unitEntry(other),
      kind = theirs?.combatType;

    return [
      [theirs?.class ?? '', entry?.[classes]?.[theirs?.class ?? ''] ?? 0],
      [
        kind ?? '',
        (kind === undefined ? 0 : entry?.unitCombatMods?.[kind] ?? 0) +
          promotedFor(unit, 'unitCombatMods', kind, game),
      ],
      [
        domainOf(theirs) ?? '',
        entry?.domainMods?.[domainOf(theirs) ?? ''] ?? 0,
      ],
      ['Animal', isAnimal(other) ? entry?.animalCombat ?? 0 : 0],
    ];
  },
  // What the level gives people, and computer players, against beasts and barbarians: in percent, less than nothing for
  //  these.
  levelAgainst = (unit: Unit, other: Unit, game: CombatGame): number => {
    const level = levelNumbers(game.difficulty),
      human = isHuman(other.player(), game.clients);

    return (
      (isAnimal(unit)
        ? (human ? level.animalBonus : level.aiAnimalBonus) ?? 0
        : 0) +
      (isBarbarianUnit(unit)
        ? (human ? level.barbarianBonus : level.aiBarbarianBonus) ?? 0
        : 0)
    );
  };

/** What `unit` has for itself wherever it fights, in percent. */
export const combatBonus = (
  unit: Unit,
  game: Pick<Game, 'unitImprovements'>
): number => promoted(unit, 'combatPercent', game);

/**
 * What helps `defender` where it stands, or hinders it, in percent, by name. Every one of them counts for the defender:
 *  what an attacker is good at takes from it. They're added together, so a defence of nothing can't be. With no
 *  `attacker`, for showing what a unit has, it's only what it has against anybody.
 */
export const defenceModifiers = (
  defender: Unit,
  attacker: Unit | null,
  game: CombatGame
): Modifier[] => {
  const entry = unitEntry(defender),
    tile = defender.tile(),
    city = game.cities.getByTile(tile),
    inCity = isCityTo(tile, defender.player(), game),
    hill = isHill(tile, game.terrainFeatures),
    growing = growingOn(tile, game),
    modifiers: Modifier[] = [
      ['Promotions', combatBonus(defender, game)],
      ...(entry?.noDefensiveBonus
        ? []
        : ([
            [tile.terrain().constructor.name, landDefence(tile, game)],
            ['Hill', hillDefence(tile, game)],
            ['Built', builtDefence(tile, defender.player(), game)],
            [
              'CityDefence',
              city === null
                ? 0
                : cityDefence(
                    city,
                    attacker !== null &&
                      !unitEntry(attacker)?.ignoreBuildingDefense,
                    game
                  ),
            ],
            [
              'Fortified',
              defender instanceof Land
                ? turnsStill(defender, game) * defines.FORTIFY_MODIFIER_PER_TURN
                : 0,
            ],
          ] as Modifier[])),
      ['City', inCity ? ownAndPromoted(defender, 'cityDefense', game) : 0],
      ['Hill', hill ? ownAndPromoted(defender, 'hillsDefense', game) : 0],
      [growing ?? '', promotedFor(defender, 'featureDefenses', growing, game)],
    ];

  if (attacker !== null) {
    const from = attacker.tile();

    modifiers.push(
      ['Level', levelAgainst(defender, attacker, game)],
      ['Level', -levelAgainst(attacker, defender, game)],
      [
        'CityAttack',
        inCity ? -ownAndPromoted(attacker, 'cityAttack', game) : 0,
      ],
      [
        'City',
        inCity && isBarbarianUnit(attacker)
          ? defines.CITY_BARBARIAN_DEFENSE_MODIFIER
          : 0,
      ],
      ['HillAttack', hill ? -promoted(attacker, 'hillsAttack', game) : 0],
      [
        'FeatureAttack',
        -promotedFor(attacker, 'featureAttacks', growing, game),
      ],
      ...against(defender, attacker, 'unitClassDefenseMods', game),
      ...against(attacker, defender, 'unitClassAttackMods', game).map(
        ([name, percent]): Modifier => [name, -percent]
      ),
      [
        'River',
        !(attacker instanceof Air) &&
        !isPromoted(attacker, 'river', game) &&
        riverBetween(from, tile, game.terrainFeatures)
          ? -defines.RIVER_ATTACK_MODIFIER
          : 0,
      ],
      [
        'Amphibious',
        attacker instanceof Land &&
        from.isWater() &&
        tile.isLand() &&
        !isPromoted(attacker, 'amphib', game)
          ? -defines.AMPHIB_ATTACK_MODIFIER
          : 0,
      ]
    );
  }

  return modifiers.filter(([, percent]) => percent !== 0);
};

/** `strength` with `percent` more, or less: what takes from it divides, so that it's never nothing. */
export const modified = (strength: number, percent: number): number =>
  percent >= 0
    ? (strength * (100 + percent)) / 100
    : (strength * 100) / (100 - percent);

/** `modifiers` all together. */
export const totalOf = (modifiers: Modifier[]): number =>
  sum(modifiers.map(([, percent]) => percent));
