import { civicTotal } from './civics';
import { knownUnit, unitEntry } from '../../unit/unitTable';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
import { cityStrains } from '@civ-clone/base-city-strain/CityStrain';
import { cultureOnTiles } from '../../culture/CultureOnTile';
import { defines } from '../../tables/defines';
import { inDisorder } from '../../city/lib/inDisorder';
import { settle } from '../../happiness/lib/settle';
import { teach } from '../../promotions/Rules/trained';
import { turnsHeld } from './hurry';
import { worldSizeOf } from '../../world/lib/worldSize';

/** For how many turns a city holds each draft against its player. */
export const draftAngerTurns = (): number =>
  turnsHeld(defines.CONSCRIPT_ANGER_DIVISOR);

const draftees = (entry: ReturnType<typeof unitEntry>): number =>
  Math.max(
    1,
    Math.floor((entry?.cost ?? 0) / defines.CONSCRIPT_POPULATION_PER_COST)
  );

/** Who `city` would make of its people: whoever of those it can train that's likeliest to be called up, as the tables have it. */
const draftable = (city: City, game: Game): typeof Unit | null =>
  game.cityBuilds
    .getByCity(city)
    .available()
    .map((buildItem) => knownUnit(buildItem.item() as never))
    .filter((known): known is NonNullable<typeof known> => known !== null)
    .reduce<{ unit: typeof Unit | null; worth: number }>(
      (best, { entry, unit }) =>
        (entry.conscription ?? 0) > best.worth
          ? { unit, worth: entry.conscription! }
          : best,
      { unit: null, worth: 0 }
    ).unit;

const draftedThisTurn = (city: City, game: Game): number => {
  const strain = game.extension(cityStrains).getByCity(city);

  return strain?.draftedOn() === game.turn.value() ? strain.draftedThen() : 0;
};

/** How many `player` may draft in a turn: by their civics, and how big the world is. */
export const mostDrafted = (player: Player, game: Game): number =>
  Math.floor(
    (civicTotal(player, ({ maxConscript }) => maxConscript, game) *
      (100 + (worldSizeOf(game.landMasses).maxConscriptModifier ?? 0))) /
      100
  );

/** Who `city` can draft now, or nobody: one a turn, in a city that's big enough, and enough its player's own. */
export const canDraft = (city: City, game: Game): typeof Unit | null => {
  const player = city.player(),
    most = mostDrafted(player, game);

  if (
    most === 0 ||
    draftedThisTurn(city, game) > 0 ||
    inDisorder(city, [], game) ||
    game.cities
      .getByPlayer(player)
      .reduce((total, each) => total + draftedThisTurn(each, game), 0) >= most
  ) {
    return null;
  }

  const felt = game.extension(cultureOnTiles),
    total = felt
      .getByTile(city.tile())
      .reduce((sum, entry) => sum + entry.value(), 0),
    size = game.cityGrowth.getByCity(city).size();

  if (
    size <= defines.CONSCRIPT_MIN_CITY_POPULATION ||
    total <= 0 ||
    Math.floor((felt.valueOf(city.tile(), player) * 100) / total) <
      defines.CONSCRIPT_MIN_CULTURE_PERCENT
  ) {
    return null;
  }

  // Last, as it takes the most finding out.
  const unit = draftable(city, game);

  return unit !== null &&
    size >= defines.CONSCRIPT_MIN_CITY_POPULATION + draftees(unitEntry(unit))
    ? unit
    : null;
};

/** Some of `city`'s people become a unit, which knows half what one trained there would, and can't move this turn. */
export const draft = (city: City, game: Game): Unit | null => {
  const UnitType = canDraft(city, game);

  if (UnitType === null) {
    return null;
  }

  const unit = new UnitType(city, city.player(), city.tile(), game.rules),
    growth = game.cityGrowth.getByCity(city);

  teach(unit, city, game, (experience) => Math.floor(experience / 2));
  unit.moves().set(0);
  unit.setActive(false);
  game
    .extension(cityStrains)
    .forCity(city)
    .draft(game.turn.value(), draftAngerTurns());

  for (let taken = 0; taken < draftees(unitEntry(unit)); taken++) {
    growth.shrink(unit);
  }

  settle(city, game);
  game.engine.emit('city:drafted', city, unit);

  return unit;
};

export default draft;
