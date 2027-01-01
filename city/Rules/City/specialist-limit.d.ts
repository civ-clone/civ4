import { Game } from '@civ-clone/core-game';
import SpecialistLimit from '@civ-clone/base-city-lifecycle/Rules/SpecialistLimit';
/** A city has as many of each kind of specialist as its buildings have work for, and any number of Citizens. */
export declare const getRules: (
  game: Pick<Game, 'cityImprovements' | 'extension' | 'playerResearch'>
) => SpecialistLimit[];
export default getRules;
