"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const PartsLayout_1 = require("@civ-clone/base-spaceship/lib/PartsLayout");
const LayoutRegistry_1 = require("@civ-clone/core-spaceship/LayoutRegistry");
// So that a saved game with a ship in it can be loaded.
LayoutRegistry_1.instance.register(PartsLayout_1.default);
//# sourceMappingURL=registerLayouts.js.map