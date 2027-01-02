"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Project = void 0;
const Buildable_1 = require("@civ-clone/core-city-build/Buildable");
/**
 * Something a whole civilization carries out, though one of its cities does the work. It stands nowhere, so it's nobody's
 *  to take and isn't lost with the city.
 */
class Project extends Buildable_1.Buildable {
    constructor(player) {
        super();
        this._player = player;
        this.addKey('player');
    }
    static build(city) {
        return new this(city.player());
    }
    player() {
        return this._player;
    }
}
exports.Project = Project;
exports.default = Project;
//# sourceMappingURL=Project.js.map