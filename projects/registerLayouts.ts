import { Layout } from '@civ-clone/core-spaceship/Layout';
import PartsLayout from '@civ-clone/base-spaceship/lib/PartsLayout';
import { instance as layoutRegistryInstance } from '@civ-clone/core-spaceship/LayoutRegistry';

// So that a saved game with a ship in it can be loaded.
layoutRegistryInstance.register(PartsLayout as unknown as typeof Layout);
