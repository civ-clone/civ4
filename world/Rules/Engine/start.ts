import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Start from '@civ-clone/core-engine/Rules/Start';
import { TILES_TO_A_STEP } from '../../lib/worldSize';
import startWorld from '@civ-clone/base-world-start/lib/startWorld';
import { worlds } from '../../../tables/worlds';

const { gridHeight, gridWidth } = worlds.find(({ key }) => key === 'Standard')!;

/** A new game's world: a Standard one, unless its options say otherwise. */
export const getRules = ({
  engine,
  landMasses,
  rules,
}: Pick<Game, 'engine' | 'landMasses' | 'rules'>): Start[] => [
  new Start(
    'civ4-world:engine/start',
    new Effect((): void => {
      startWorld(rules, engine, {
        landMassRegistry: landMasses,
        defaults: {
          topologyId: 'square',
          height: gridHeight * TILES_TO_A_STEP,
          width: gridWidth * TILES_TO_A_STEP,
          landCoverage: 0.22,
          landSize: 0.2,
          maxIterations: 20,
        },
        topologyIds: ['square'],
        check: (): void => {
          if (engine.option('earth', false)) {
            throw new Error(
              "start: these rules have no Earth map yet, so the 'earth' option can't be used."
            );
          }
        },
      });
    })
  ),
];

export default getRules;
