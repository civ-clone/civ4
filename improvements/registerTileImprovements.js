"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const tileImprovements = require("./TileImprovements");
const AvailableTileImprovementRegistry_1 = require("@civ-clone/core-tile-improvement/AvailableTileImprovementRegistry");
AvailableTileImprovementRegistry_1.instance.register(...Object.values(tileImprovements));
//# sourceMappingURL=registerTileImprovements.js.map