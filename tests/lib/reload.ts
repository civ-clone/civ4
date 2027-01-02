import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import { Peace, War } from '@civ-clone/library-diplomacy/Declarations';
import { Game, defaultGame } from '@civ-clone/core-game';
import { Gold } from '../../city/Yields';
import { Grassland } from '../../world/Terrains';
import { DISPOSITIONS } from '@civ-clone/core-save-game/registries';
import Player from '@civ-clone/core-player/Player';
import { Road } from '../../improvements/TileImprovements';
import { TileOwner } from '@civ-clone/core-territory/TileOwner';
import { hydrate } from '@civ-clone/core-save-game/hydrate';
import { registerClasses } from '@civ-clone/core-save-game/registerClasses';
import { save } from '@civ-clone/core-save-game/save';
import { withRules } from './play';

/** `each` with every class a host would have it know. */
const known = (each: Game): Game => {
  (Object.keys(DISPOSITIONS) as (keyof typeof DISPOSITIONS)[])
    .filter((name) => DISPOSITIONS[name] === 'classes')
    .forEach((name) => {
      const registry = (each as any)[name],
        all = (defaultGame as any)[name]?.entries() ?? [];

      registry?.register?.(
        ...all.filter((entry: unknown) => !registry.includes(entry))
      );
    });
  each.classes.register(Contact, Gold, Grassland, Peace, Road, TileOwner, War);
  registerClasses(each);

  return each;
};

/** `game`, saved and loaded again, by one with the rules of `also` besides. */
export const reload = (
  game: Game,
  also: (game: Game) => void = () => {}
): Game => {
  const loaded = withRules(new Game());

  also(loaded);

  [game, loaded].forEach((each) =>
    each.engine.registerPlugins({ '@civ-clone/civ4': '0.1.0' } as any)
  );

  const saved = JSON.parse(JSON.stringify(save(known(game))));

  loaded.civilizations.register(
    ...game.players.map(
      (each: Player) => each.civilization().constructor as any
    )
  );
  hydrate(saved, known(loaded));

  return loaded;
};
