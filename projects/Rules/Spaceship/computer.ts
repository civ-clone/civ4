import { chanceOf, countOf, flightTurns, turnsLeft } from '../../lib/ship';
import ComputerLaunch from '@civ-clone/base-spaceship/lib/Rules/ComputerLaunch';
import ComputerSpaceshipPart from '@civ-clone/base-spaceship/lib/Rules/ComputerSpaceshipPart';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Part from '@civ-clone/core-spaceship/Part';
import Spaceship from '@civ-clone/core-spaceship/Spaceship';
import { partTable } from '../../projectTable';

/** What computer players build for their ships, and when they go. */
export const getRules = ({
  spaceships,
  turn,
}: Pick<Game, 'spaceships' | 'turn'>): (
  | ComputerLaunch
  | ComputerSpaceshipPart
)[] => [
  // What the ship can't go without first, the dearest of it before the rest, then what makes it surer, then quicker.
  new ComputerSpaceshipPart(
    'civ4-projects:spaceship/computer/part',
    new Effect(
      (
        spaceship: Spaceship,
        available: (typeof Part)[],
        building: (typeof Part)[]
      ): typeof Part | null => {
        const wanted = partTable
          .filter(({ item }) => available.includes(item))
          .map(({ entry, item, least }) => ({
            item,
            cost: entry.cost,
            isNeeded:
              countOf(spaceship, item) +
                building.filter((other) => other === item).length <
              least,
            isSurer: (entry.successRate ?? 0) > 0,
          }))
          .sort(
            (a, b) =>
              Number(b.isNeeded) - Number(a.isNeeded) ||
              (a.isNeeded ? b.cost - a.cost : 0) ||
              Number(b.isSurer) - Number(a.isSurer) ||
              b.cost - a.cost
          );

        return wanted[0]?.item ?? null;
      }
    )
  ),
  // Only one that's sure to arrive goes, unless somebody would beat it there: then it's now or never. But there's no
  //  racing one that's sure to arrive sooner.
  new ComputerLaunch(
    'civ4-projects:spaceship/computer/launch',
    new Effect((spaceship: Spaceship): boolean => {
      const turns = flightTurns(spaceship),
        ahead = spaceships
          .entries()
          .map((other) => ({ other, left: turnsLeft(other, { turn }) }))
          .filter(({ left }) => left !== null && left <= turns);

      if (
        ahead.some(
          ({ left, other }) => left! < turns && chanceOf(other) === 100
        )
      ) {
        return false;
      }

      return ahead.length > 0
        ? chanceOf(spaceship) > 0
        : chanceOf(spaceship) === 100;
    })
  ),
];

export default getRules;
