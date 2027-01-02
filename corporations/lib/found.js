"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.foundCorporation = exports.mayBeFoundedIn = void 0;
const FoundedCorporation_1 = require("../FoundedCorporation");
const civics_1 = require("../../civics/lib/civics");
const corporations_1 = require("./corporations");
/** Whether `corporation` could be founded in `city`: once in a game, and not where one it's a rival of is run from. */
const mayBeFoundedIn = (city, corporation, game) => game.extension(FoundedCorporation_1.foundedCorporations).called(corporation.key) === null &&
    !(0, corporations_1.isRivalsSeat)(city, corporation, game) &&
    !(0, civics_1.hasCivic)(city.player(), ({ noCorporations }) => noCorporations, game) &&
    (0, corporations_1.suppliesIn)(city, corporation, game) > 0;
exports.mayBeFoundedIn = mayBeFoundedIn;
/** `corporation` is founded in `city`, if it hasn't been anywhere, and has its first branch there. */
const foundCorporation = (city, corporation, game) => {
    const all = game.extension(FoundedCorporation_1.foundedCorporations);
    if (all.called(corporation.key) !== null) {
        return;
    }
    const founded = new FoundedCorporation_1.default(corporation.key, city, game.turn.value());
    all.register(founded);
    game.engine.emit('corporation:founded', city.player(), founded, city);
    (0, corporations_1.openIn)(city, corporation, game);
};
exports.foundCorporation = foundCorporation;
exports.default = exports.foundCorporation;
//# sourceMappingURL=found.js.map