"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.projectsDone = exports.ProjectRegistry = void 0;
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Project_1 = require("./Project");
const Extension_1 = require("@civ-clone/core-game/Extension");
/** Every project anybody has carried out. */
class ProjectRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(Project_1.default);
    }
    /** How many of `Type` there are: `player`'s, or anybody's. */
    count(Type, player = null) {
        return this.filter((project) => project instanceof Type &&
            (player === null || project.player() === player)).length;
    }
}
exports.ProjectRegistry = ProjectRegistry;
/** Saved with the game. */
exports.projectsDone = (0, Extension_1.defineExtension)('civ4-projects:done', {
    create: () => new ProjectRegistry(),
    disposition: 'state',
});
exports.default = ProjectRegistry;
//# sourceMappingURL=ProjectRegistry.js.map