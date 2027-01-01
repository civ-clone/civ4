import { Game } from '@civ-clone/core-game';
import { Build } from '@civ-clone/core-city-build/Rules/Build';
import { processTable } from '../../processTable';
import { siteRule } from '@civ-clone/base-city-improvement-rules/lib/build';

/** Each needs its advance. */
export const getRules = ({
  playerResearch,
}: Pick<Game, 'playerResearch'>): Build[] =>
  processTable.map(({ advance, process }) =>
    siteRule(`civ4-processes:city/build/${process.name}`, process, (city) =>
      playerResearch.getByPlayer(city.player()).completed(advance)
    )
  );

export default getRules;
