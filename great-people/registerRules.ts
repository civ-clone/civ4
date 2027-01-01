import { GreatGeneralProgress } from '@civ-clone/base-great-general/GreatGeneralProgress';
import { Game, defaultGame } from '@civ-clone/core-game';
import action, { artists } from './Rules/Unit/action';
import cityYield from './Rules/City/yield';
import {
  civ4Kind,
  civ4Pool,
  civ4Threshold,
} from '@civ-clone/core-great-person/styles';
import done from './Rules/Unit/done';
import first from './Rules/Research/first';
import generals from './Rules/Unit/generals';
import goldenAge from './Rules/Player/goldenAge';
import { greatPeopleTable } from './greatPeopleTable';
import { joinedYieldRules } from '@civ-clone/base-unit-action-great-person/join';
import { registerGoldenAges } from '@civ-clone/base-golden-age/goldenAge';
import { registerGreatPeople } from '@civ-clone/core-great-person/greatPeople';
import { registerGreatWorks } from '@civ-clone/base-unit-action-great-person/greatWork';
import GoldenAgePointsFactor from '@civ-clone/base-golden-age/Rules/GoldenAgePointsFactor';
import Effect from '@civ-clone/core-rule/Effect';

const prefix = 'civ4-great-people';

export const register = (game: Game): void => {
  registerGreatPeople(game, {
    prefix,
    kinds: greatPeopleTable.map(({ kind }) => kind),
  });
  registerGreatWorks(game, { prefix, kinds: artists });
  game.classes.register(GreatGeneralProgress);
  registerGoldenAges(game, { prefix });

  game.rules.register(
    ...civ4Threshold(game, { prefix }, { every: 10 }),
    ...civ4Pool({ prefix }),
    ...civ4Kind(game, { prefix }),
    ...action(game),
    ...cityYield(game),
    ...joinedYieldRules(game, { prefix }),
    ...done(game),
    ...goldenAge(game),
    ...generals(game),
    ...first(game),
    // It's added to with everything else that hurries them (`greatPeoplePercent`), and not on top of it.
    new GoldenAgePointsFactor(
      `${prefix}:golden-age/points-factor`,
      new Effect((): number => 1)
    )
  );
};

register(defaultGame);

export default register;
