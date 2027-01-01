import WorldChoices from '@civ-clone/core-world-generator/Rules/WorldChoices';
import { Game } from '@civ-clone/core-game';
import PickGenerator from '@civ-clone/core-world-generator/Rules/PickGenerator';
/**
 * The game's random world, whatever generators are registered (an add-on or a scenario with one of its own has a `High` rule,
 *  and a `WorldChoices` one with it), and what a new game may choose about it: how much land and how it
 *  lies, climate, temperature and age. Any not chosen is rolled for.
 */
export declare const getRules: ({
  engine,
  rng,
  rules,
}: Pick<Game, 'engine' | 'rng' | 'rules'>) => (PickGenerator | WorldChoices)[];
export default getRules;
