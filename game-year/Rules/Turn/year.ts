import Effect from '@civ-clone/core-rule/Effect';
import Year from '@civ-clone/core-game-year/Rules/Year';
import { yearOf } from '../../lib/calendar';

export const getRules = (): Year[] => [
  new Year('civ4-game-year:turn/year/calendar', new Effect(yearOf)),
];

export default getRules;
