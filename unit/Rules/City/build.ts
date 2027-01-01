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
    rule('not-outdone', (known, city) => !isOutdone(known, city, game)),
  ];
};

export default getRules;
