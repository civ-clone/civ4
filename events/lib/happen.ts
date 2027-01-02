import Chronicle, { chronicles } from '../Chronicle';
import Happening, { happenings } from '../Happening';
import { chanceOf, mayGoOn, sceneFor } from './scene';
import { eventCalled, eventTable } from '../eventTable';
import { choicesFor, goldOf } from './choices';
import { EventTriggerEntry } from '../../tables/eventTriggers';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { ask } from '@civ-clone/base-council/voting';
import { bestOf } from './worth';
import { choiceCalled } from '../eventTable';
import { choose } from './carryOut';
import { civilizations } from '@civ-clone/base-game-end/lib/civilizations';
import { defines } from '../../tables/defines';
import { eraOf } from '../../science/lib/era';
import { eras } from '../../tables/eras';
import { isComputer } from '../../diplomacy/lib/isComputer';
import { typeNameOf } from '@civ-clone/core-data-object/DataObject';

declare global {
  interface ChoiceMetaDataMap {
    /** What to do about what has happened, by the key the tables have each choice under. */
    'event.choose': string;
  }
}

/** How many turns somebody has to say what they'd do before it's done for them. */
const PATIENCE = 2;

/** Which events this game has: each only so often, so that no two games have quite the same. */
const isInGame = (key: string, game: Game): boolean => {
  const registry = game.extension(chronicles);

  let left = registry.getByPlayer(null);

  if (left === null) {
    left = new Chronicle(
      null,
      eventTable
        .filter(
          ({ percentGamesActive = 100 }) =>
            Math.floor(game.rng() * 100) >= percentGamesActive
        )
        .map((event) => event.key)
    );
    registry.register(left);
  }

  return !left.has(key);
};

/** `event` has come up for `player`, and for everybody if the world has room for only one. */
const note = (event: EventTriggerEntry, player: Player, game: Game): void => {
  const registry = game.extension(chronicles);

  if (!event.recurring) {
    (event.global
      ? civilizations(game.players.entries(), game.rules)
      : [player]
    ).forEach((each) => registry.forPlayer(each).note(event.key));
  }
};

const settleBy = (
  key: string | null,
  happening: Happening,
  game: Game,
  isAsked: boolean = false
): void => {
  game.extension(happenings).unregister(happening);

  if (key !== null) {
    choose(key, happening, game, isAsked);
  }
};

/** Something has happened: a computer player does what they will at once, as does anybody with only one thing to do. */
const happen = (happening: Happening, game: Game): void => {
  const choices = choicesFor(happening, game);

  game.engine.emit('event:happened', happening);

  if (isComputer(happening.player(), game) || choices.length < 2) {
    settleBy(
      choices.length < 2
        ? choices[0] ?? null
        : bestOf(choices, happening, game),
      happening,
      game
    );

    return;
  }

  if (!game.extension(happenings).entries().includes(happening)) {
    game.extension(happenings).register(happening);
  }
};

/** What goes on happening to `player` from before, and what they've left too long. */
const goOn = (player: Player, game: Game): void =>
  game
    .extension(happenings)
    .getByPlayer(player)
    .forEach((happening): void => {
      const event = eventCalled(happening.event()),
        turns = game.turn.value() - happening.turn();

      if (turns < 0) {
        return;
      }

      if (event.prereqEvents !== undefined && turns === 0) {
        // Whatever came of it before, it only goes on where there's still cause.
        if (mayGoOn(player, event, happening.city(), game)) {
          happen(happening, game);
        } else {
          game.extension(happenings).unregister(happening);
        }
      } else if (isComputer(player, game) || turns > PATIENCE) {
        settleBy(
          bestOf(choicesFor(happening, game), happening, game),
          happening,
          game
        );
      }
    });

/** Something may happen to `player`, as their turn comes: seldom at first, and then more often. */
export const mayHappen = (player: Player, game: Game): void => {
  if (!civilizations(game.players.entries(), game.rules).includes(player)) {
    return;
  }

  goOn(player, game);

  if (game.cities.getByPlayer(player).length === 0) {
    return;
  }

  const now = eraOf(game.playerResearch.getByPlayer(player)),
    era = eras.find(({ key }) => key === now);

  if (
    game.turn.value() - 1 < defines.FIRST_EVENT_DELAY_TURNS ||
    Math.floor(game.rng() * defines.EVENT_PROBABILITY_ROLL_SIDES) >=
      (era?.eventChancePerTurn ?? 0)
  ) {
    return;
  }

  const fired = game.extension(chronicles).getByPlayer(player),
    possible = eventTable
      .filter(({ key }) => isInGame(key, game) && !fired?.has(key))
      .flatMap((event): { chance: number; happening: Happening }[] => {
        const chance = chanceOf(player, event, game),
          scene = chance > 0 ? sceneFor(player, event, game) : null,
          happening =
            scene === null
              ? null
              : new Happening(event.key, player, game.turn.value(), scene);

        return happening === null || choicesFor(happening, game).length === 0
          ? []
          : [{ chance, happening }];
      });

  let roll = Math.floor(
    game.rng() * possible.reduce((total, { chance }) => total + chance, 0)
  );

  const come = possible.find(({ chance }) => (roll -= chance) < 0);

  if (come !== undefined) {
    note(eventCalled(come.happening.event()), player, game);
    happen(come.happening, game);
  }
};

/** What `happening` is, in plain words, for whoever's asked about it. */
export const toldOf = (happening: Happening, game: Game): object => {
  const event = eventCalled(happening.event()),
    open = choicesFor(happening, game),
    other = happening.other(),
    unit = happening.unit();

  return {
    building: happening.building(),
    city: happening.city()?.name() ?? null,
    // All there is to do, with what can't be done now.
    choices: event.events.map((key) => {
      const gold = goldOf(choiceCalled(key), happening, game);

      return { gold, isOpen: open.includes(key), key };
    }),
    event: event.key,
    other:
      other === null ? null : typeNameOf(other.civilization().sourceClass()),
    otherCity: happening.otherCity()?.name() ?? null,
    religion: happening.religion(),
    unit: unit === null ? null : typeNameOf(unit.sourceClass()),
  };
};

/** Asks `player`, a person, what to do about each thing that has happened. Nothing here waits for an answer. */
export const askAbout = async (player: Player, game: Game): Promise<void> => {
  for (const happening of game.extension(happenings).getByPlayer(player)) {
    const isWaiting = (): boolean =>
      game.extension(happenings).entries().includes(happening);

    // What they choose may have gone by the time they do, so they're asked again, if only once.
    for (let asks = 0; asks < 2 && isWaiting(); asks++) {
      if (happening.turn() > game.turn.value()) {
        break;
      }

      const choices = choicesFor(happening, game),
        key =
          choices.length < 2
            ? choices[0] ?? null
            : await ask(
                happening,
                player,
                'event.choose',
                choices,
                toldOf(happening, game),
                game
              );

      // Being asked already, or it was settled meanwhile.
      if (key === undefined || !isWaiting()) {
        break;
      }

      const open = choicesFor(happening, game);

      if (key === null || open.includes(key)) {
        settleBy(key, happening, game, choices.length > 1);
      } else if (asks > 0) {
        settleBy(bestOf(open, happening, game), happening, game);
      }
    }
  }
};
