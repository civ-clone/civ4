import { defines } from '../../tables/defines';
import { speeds } from '../../tables/speeds';

/** How many turns take how many months each, one after another, at the usual speed. */
const calendar = speeds.find(({ key }) => key === 'Normal')!.gameTurn;

/** The year of `turn`, the first being 1. The last of them go on as they end. */
export const yearOf = (turn: number): number => {
  let left = Math.max(0, turn - 1),
    months = 0;

  calendar.forEach(({ monthIncrement, turnsPerIncrement }, index) => {
    const passed =
      index === calendar.length - 1 ? left : Math.min(left, turnsPerIncrement);

    months += passed * monthIncrement;
    left -= passed;
  });

  return defines.START_YEAR + Math.floor(months / 12);
};

/** How many turns a game lasts, if nobody wins it sooner. */
export const gameTurns = calendar.reduce(
  (total, { turnsPerIncrement }) => total + turnsPerIncrement,
  0
);

export default yearOf;
