import {
  StrategyNote,
  generateKey,
} from '@civ-clone/core-strategy/StrategyNote';
import {
  experienceDependencies,
  levelsTakenOf,
} from '@civ-clone/base-unit-experience/experience';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
import civilizations from '@civ-clone/base-game-end/lib/civilizations';

/** What has once been so counts ever after, for some of what can be built. Each is kept in a note, so that a save has it. */
const CIVILIZATIONS = 'civ4-buildings:most-civilizations';

const bestLevelKey = (player: Player): string =>
  generateKey('civ4-buildings:best-level', player);

type NoteGame = Pick<Game, 'strategyNotes'>;

const noted = (key: string, { strategyNotes }: NoteGame): number =>
  strategyNotes.getByKey<number>(key)?.value() ?? 0;

const note = (key: string, value: number, game: NoteGame): void => {
  if (value > noted(key, game)) {
    game.strategyNotes.replace(new StrategyNote(key, value));
  }
};

type CivilizationGame = NoteGame & Pick<Game, 'players' | 'rules'>;

/** The most civilizations there have been at once: those since lost count still. */
export const civilizationsEver = (game: CivilizationGame): number =>
  Math.max(
    noted(CIVILIZATIONS, game),
    civilizations(game.players.entries(), game.rules).length
  );

export const noteCivilizations = (game: CivilizationGame): void =>
  note(CIVILIZATIONS, civilizationsEver(game), game);

type VeteranGame = NoteGame &
  Pick<Game, 'units'> &
  Parameters<typeof experienceDependencies>[0];

// A unit begins at level one, with nothing learnt.
const levelIn = (unit: Unit, game: VeteranGame): number =>
  levelsTakenOf(unit, experienceDependencies(game)) + 1;

/** The highest level a unit of `player`'s has got to, whatever has become of it. */
export const bestLevelEver = (player: Player, game: VeteranGame): number =>
  Math.max(
    noted(bestLevelKey(player), game),
    ...game.units.getByPlayer(player).map((unit) => levelIn(unit, game))
  );

/** As `unit` is lost. */
export const noteLevel = (unit: Unit, game: VeteranGame): void =>
  note(bestLevelKey(unit.player()), levelIn(unit, game), game);
