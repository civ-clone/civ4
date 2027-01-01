import { experienceDependencies } from '@civ-clone/base-unit-experience/experience';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
type NoteGame = Pick<Game, 'strategyNotes'>;
type CivilizationGame = NoteGame & Pick<Game, 'players' | 'rules'>;
/** The most civilizations there have been at once: those since lost count still. */
export declare const civilizationsEver: (game: CivilizationGame) => number;
export declare const noteCivilizations: (game: CivilizationGame) => void;
type VeteranGame = NoteGame &
  Pick<Game, 'units'> &
  Parameters<typeof experienceDependencies>[0];
/** The highest level a unit of `player`'s has got to, whatever has become of it. */
export declare const bestLevelEver: (
  player: Player,
  game: VeteranGame
) => number;
/** As `unit` is lost. */
export declare const noteLevel: (unit: Unit, game: VeteranGame) => void;
export {};
