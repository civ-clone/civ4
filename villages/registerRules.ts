import { Game, defaultGame } from '@civ-clone/core-game';
import {
  emitHutActionPerformed,
  enterHut,
  onHut,
} from '@civ-clone/base-goody-hut/lib/entering';
import ActionPerformed from '@civ-clone/core-goody-hut/Rules/ActionPerformed';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import Unit from '@civ-clone/core-unit/Unit';
import action from './Rules/GoodyHut/action';
import built from './Rules/World/built';
import discovered from './Rules/GoodyHut/discovered';
import { isBarbarianUnit } from '../unit/lib/barbarians';
import { unitEntry } from '../unit/unitTable';

export const register = (game: Game): void =>
  game.rules.register(
    ...action(game),
    ...built(game),
    ...discovered(game),
    new ActionPerformed(
      'civ4-villages:goody-hut/action-performed/told',
      new Effect(emitHutActionPerformed(game.engine))
    ),
    // Barbarians leave them be, and nobody finds one from the air.
    new Moved(
      'civ4-villages:unit/moved/village',
      new Criterion(
        (unit: Unit): boolean =>
          !isBarbarianUnit(unit) && unitEntry(unit)?.domain !== 'Air'
      ),
      new Criterion(onHut(game.goodyHuts)),
      new Effect(enterHut(game.goodyHuts))
    )
  );

register(defaultGame);

export default register;
