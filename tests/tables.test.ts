import { advances } from '../tables/advances';
import { bonuses } from '../tables/bonuses';
import { buildingClasses } from '../tables/buildingClasses';
import { buildings } from '../tables/buildings';
import { civics } from '../tables/civics';
import { civilizations } from '../tables/civilizations';
import { corporations } from '../tables/corporations';
import { defines } from '../tables/defines';
import { difficulties } from '../tables/difficulties';
import { expect } from 'chai';
import { improvements } from '../tables/improvements';
import { leaders } from '../tables/leaders';
import { projects } from '../tables/projects';
import { promotions } from '../tables/promotions';
import { religions } from '../tables/religions';
import { traits } from '../tables/traits';
import { unitClasses } from '../tables/unitClasses';
import { units } from '../tables/units';

const keysOf = (table: { key: string }[]): string[] =>
    table.map(({ key }) => key),
  // What `table` names in `named` that isn't in `known`, and how many it names.
  unknown = <Entry>(
    table: Entry[],
    named: (entry: Entry) => (string | undefined)[],
    known: { key: string }[]
  ): [count: number, unknown: string[]] => {
    const names = table
      .flatMap(named)
      .filter((name): name is string => name !== undefined);

    return [
      names.length,
      names.filter((name) => !keysOf(known).includes(name)),
    ];
  };

// The entry of `table` called `key`.
const of = <Entry extends { key: string }>(
  table: Entry[],
  key: string
): Entry => table.find((entry) => entry.key === key)!;

describe('the tables', (): void => {
  it('should hold what Beyond the Sword has', (): void => {
    const playable = civilizations.filter(
      (civilization) => !('Barbarian' in civilization.leaders)
    );

    expect(playable.length).to.equal(34);
    expect(
      playable.flatMap((civilization) => Object.keys(civilization.leaders))
        .length
    ).to.equal(52);
    expect(
      Object.entries({
        advances,
        buildings,
        civics,
        corporations,
        promotions,
        religions,
        traits,
        units,
      }).map(([name, table]) => [name, table.length])
    ).to.eql([
      ['advances', 92],
      ['buildings', 159],
      ['civics', 25],
      ['corporations', 7],
      ['promotions', 54],
      ['religions', 7],
      ['traits', 11],
      ['units', 123],
    ]);
    expect(defines.MAX_HIT_POINTS).to.equal(100);
    expect(defines.COMBAT_DAMAGE).to.equal(20);
  });

  it('should have a key of its own for each entry', (): void =>
    [
      advances,
      bonuses,
      buildingClasses,
      buildings,
      civics,
      civilizations,
      corporations,
      improvements,
      leaders,
      projects,
      promotions,
      religions,
      traits,
      unitClasses,
      units,
    ].forEach((table) =>
      expect(new Set(keysOf(table)).size).to.equal(table.length)
    ));

  it('should only name what another table has', (): void => {
    const named = [
      unknown(
        units,
        ({ prereqTech, techTypes }) => [prereqTech, ...(techTypes ?? [])],
        advances
      ),
      unknown(
        units,
        ({ bonusType, prereqBonuses }) => [bonusType, ...(prereqBonuses ?? [])],
        bonuses
      ),
      unknown(
        units,
        (unit) => [unit.class, ...Object.keys(unit.unitClassUpgrades ?? {})],
        unitClasses
      ),
      unknown(
        buildings,
        ({ obsoleteTech, prereqTech, techTypes }) => [
          obsoleteTech,
          prereqTech,
          ...(techTypes ?? []),
        ],
        advances
      ),
      unknown(
        buildings,
        ({ buildingClass }) => [buildingClass],
        buildingClasses
      ),
      unknown(
        advances,
        ({ andPrereqs, orPrereqs }) => [
          ...(andPrereqs ?? []),
          ...(orPrereqs ?? []),
        ],
        advances
      ),
      unknown(civics, ({ techPrereq }) => [techPrereq], advances),
      unknown(
        promotions,
        ({ promotionPrereq, promotionPrereqOr1, promotionPrereqOr2 }) => [
          promotionPrereq,
          promotionPrereqOr1,
          promotionPrereqOr2,
        ],
        promotions
      ),
      unknown(corporations, ({ prereqBonuses }) => prereqBonuses, bonuses),
      unknown(leaders, (leader) => Object.keys(leader.traits ?? {}), traits),
    ];

    expect(named.flatMap(([, missing]) => missing)).to.eql([]);
    named.forEach(([count]) => expect(count).to.be.greaterThan(6));
  });

  it('should have each advance within reach of one with no requirements', (): void => {
    const known = new Set<string>();

    for (let before = -1; before !== known.size; ) {
      before = known.size;
      advances
        .filter(
          ({ andPrereqs = [], orPrereqs = [] }) =>
            andPrereqs.every((key) => known.has(key)) &&
            (orPrereqs.length === 0 || orPrereqs.some((key) => known.has(key)))
        )
        .forEach(({ key }) => known.add(key));
    }

    expect(keysOf(advances).filter((key) => !known.has(key))).to.eql([]);
  });

  it('should have the numbers the game has', (): void => {
    expect(of(advances, 'Writing').cost).to.equal(120);
    expect(of(units, 'Axeman')).to.deep.include({
      combat: 5,
      cost: 35,
      unitCombatMods: { Melee: 50 },
    });
    expect(of(difficulties, 'Deity')).to.deep.include({
      researchPercent: 130,
      aiGrowthPercent: 80,
    });
    expect(defines.AI_HANDICAP).to.equal('Noble');
    expect(defines.MIN_CONVERSION_TURNS).to.equal(5);
  });

  it('should say what the barbarians can’t build', (): void => {
    const barbarians = of(civilizations, 'BarbarianState');

    expect(barbarians.noUnits).to.include('Settler');
    expect(barbarians.noUnits!.length).to.equal(68);
    expect(barbarians.noBuildings).to.include('Palace');
    expect(barbarians.noBuildings!.length).to.equal(85);
  });
});
