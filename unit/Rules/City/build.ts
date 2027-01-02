import { corporationCalled } from '../../../corporations/corporationTable';
import { isActiveIn } from '../../../corporations/lib/corporations';
import { buildingCalled } from '../../../buildings/buildingTable';
import { buildingsIn } from '../../../buildings/lib/buildings';
import { hasCivic } from '../../../civics/lib/civics';
import { hasReligion } from '../../../religion/lib/religions';
import { unitClasses } from '../../../tables/unitClasses';
import { Build, IBuildCriterion } from '@civ-clone/core-city-build/Rules/Build';
import { KnownUnit, knownUnit } from '../../unitTable';
import { isOutdone, isTrainingGround, unitFor } from '../../lib/training';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { IConstructor } from '@civ-clone/core-registry/Registry';
import Unit from '@civ-clone/core-unit/Unit';

/** Which units a city may train, besides what each needs (`Requirements`). */
export const getRules = (game: Game): Build[] => {
  const knownItem = (BuildItem: IConstructor): KnownUnit | null =>
      Object.prototype.isPrototypeOf.call(Unit, BuildItem)
        ? knownUnit(BuildItem as unknown as typeof Unit)
        : null,
    rule = (
      name: string,
      allows: (known: KnownUnit, city: City) => boolean
    ): Build =>
      new Build(
        `civ4-unit:city/build/${name}`,
        Unit,
        new Criterion(
          (city: City, BuildItem: IConstructor): boolean =>
            knownItem(BuildItem) !== null
        ),
        new Effect(
          (city: City, BuildItem: IConstructor): IBuildCriterion =>
            new Criterion((): boolean => allows(knownItem(BuildItem)!, city))
        )
      );

  return [
    rule(
      'own-version',
      (known, city) => unitFor(city.player(), known.entry.class) === known
    ),
    rule('site', (known, city) => isTrainingGround(known, city, game)),
    rule(
      'religion',
      ({ entry }, city) =>
        entry.prereqReligion === undefined ||
        hasReligion(city, entry.prereqReligion, game)
    ),
    // Wherever theirs has a branch that's doing something.
    rule(
      'corporation',
      ({ entry }, city) =>
        entry.prereqCorporation === undefined ||
        isActiveIn(city, corporationCalled(entry.prereqCorporation), game)
    ),
    rule('building', ({ entry }, city) => {
      if (entry.prereqBuilding === undefined) {
        return true;
      }

      const needed = buildingCalled(entry.prereqBuilding);

      // Some civics have no need of it.
      return (
        buildingsIn(city, game).includes(needed) ||
        hasCivic(
          city.player(),
          ({ specialBuildingNotRequireds }) =>
            specialBuildingNotRequireds?.[
              needed.entry.specialBuildingType as 'Monastery'
            ] !== undefined,
          game
        )
      );
    }),
    // No more than so many at a time, with those other cities are to train.
    rule('limit', (known, city) => {
      const most = unitClasses.find(
        ({ key }) => key === known.entry.class
      )!.maxPlayerInstances;

      return (
        most === undefined ||
        game.units
          .getByPlayer(city.player())
          .filter((unit) => !unit.destroyed() && knownUnit(unit) === known)
          .length +
          game.cityBuilds
            .filter(
              (other) =>
                other.city() !== city &&
                other.city().player() === city.player() &&
                !other.city().destroyed()
            )
            .flatMap((other): unknown[] => [
              other.building()?.item(),
              ...other.queued(),
            ])
            .filter((item) => item === known.unit).length <
          most
      );
    }),
    rule('not-outdone', (known, city) => !isOutdone(known, city, game)),
  ];
};

export default getRules;
