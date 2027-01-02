import { KnownPart, KnownProject, isPart, projectTable } from '../projectTable';
import { ApolloProgramme } from '../Projects';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import { countOf } from './ship';
import { projectsDone } from '../ProjectRegistry';

type ProjectGame = Pick<
  Game,
  'cities' | 'cityBuilds' | 'extension' | 'spaceships'
>;

/** Whether `city`'s player has room for another, besides those their other cities are at work on. */
export const hasRoom = (
  known: KnownProject | KnownPart,
  city: City,
  game: ProjectGame
): boolean => {
  const { cities, cityBuilds, spaceships } = game,
    player = city.player(),
    underWay = cities
      .getByPlayer(player)
      .filter(
        (other) =>
          other !== city &&
          (cityBuilds.getByCity(other)?.building()?.item() as unknown) ===
            known.item
      ).length,
    done = isPart(known)
      ? countOf(spaceships.getActiveByPlayer(player), known.item)
      : game
          .extension(projectsDone)
          .count(
            known.item,
            known.entry.maxGlobalInstances === undefined ? player : null
          );

  return done + underWay < known.limit;
};

/** Whether what has to have been done first has been: by anybody, or by this player. */
export const isReadyFor = (
  known: KnownProject | KnownPart,
  city: City,
  game: Pick<Game, 'extension' | 'spaceships'>
): boolean => {
  const done = game.extension(projectsDone),
    { anyonePrereqProject } = known.entry,
    first = projectTable.find(({ entry }) => entry.key === anyonePrereqProject);

  if (first !== undefined && done.count(first.item) === 0) {
    return false;
  }

  return (
    !isPart(known) ||
    (done.count(ApolloProgramme, city.player()) > 0 &&
      // Nor is another built by whoever's has arrived, where the game goes on after that.
      !game.spaceships
        .getBy('player', city.player())
        .some((spaceship) => spaceship.successful() === true) &&
      // Nothing more goes on a ship that has left.
      (game.spaceships.getActiveByPlayer(city.player())?.launched() ??
        false) === false)
  );
};
