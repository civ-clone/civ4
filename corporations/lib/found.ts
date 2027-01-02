import FoundedCorporation, { foundedCorporations } from '../FoundedCorporation';
import City from '@civ-clone/core-city/City';
import { CorporationEntry } from '../../tables/corporations';
import { Game } from '@civ-clone/core-game';
import { hasCivic } from '../../civics/lib/civics';
import { isRivalsSeat, openIn, suppliesIn } from './corporations';

/** Whether `corporation` could be founded in `city`: once in a game, and not where one it's a rival of is run from. */
export const mayBeFoundedIn = (
  city: City,
  corporation: CorporationEntry,
  game: Game
): boolean =>
  game.extension(foundedCorporations).called(corporation.key) === null &&
  !isRivalsSeat(city, corporation, game) &&
  !hasCivic(city.player(), ({ noCorporations }) => noCorporations, game) &&
  suppliesIn(city, corporation, game) > 0;

/** `corporation` is founded in `city`, if it hasn't been anywhere, and has its first branch there. */
export const foundCorporation = (
  city: City,
  corporation: CorporationEntry,
  game: Game
): void => {
  const all = game.extension(foundedCorporations);

  if (all.called(corporation.key) !== null) {
    return;
  }

  const founded = new FoundedCorporation(
    corporation.key,
    city,
    game.turn.value()
  );

  all.register(founded);
  game.engine.emit('corporation:founded', city.player(), founded, city);
  openIn(city, corporation, game);
};

export default foundCorporation;
