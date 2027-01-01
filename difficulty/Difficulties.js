"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Deity = exports.Immortal = exports.Emperor = exports.Monarch = exports.Prince = exports.Noble = exports.Warlord = exports.Chieftain = exports.Settler = void 0;
const Difficulty_1 = require("@civ-clone/core-difficulty/Difficulty");
// Civilization IV's nine levels, in their order, each its place in `tables/difficulties`. None of the shared levels of
//  the same names is in the same place.
class Settler extends Difficulty_1.default {
    static level() {
        return 0;
    }
}
exports.Settler = Settler;
class Chieftain extends Difficulty_1.default {
    static level() {
        return 1;
    }
}
exports.Chieftain = Chieftain;
class Warlord extends Difficulty_1.default {
    static level() {
        return 2;
    }
}
exports.Warlord = Warlord;
class Noble extends Difficulty_1.default {
    static level() {
        return 3;
    }
}
exports.Noble = Noble;
class Prince extends Difficulty_1.default {
    static level() {
        return 4;
    }
}
exports.Prince = Prince;
class Monarch extends Difficulty_1.default {
    static level() {
        return 5;
    }
}
exports.Monarch = Monarch;
class Emperor extends Difficulty_1.default {
    static level() {
        return 6;
    }
}
exports.Emperor = Emperor;
class Immortal extends Difficulty_1.default {
    static level() {
        return 7;
    }
}
exports.Immortal = Immortal;
class Deity extends Difficulty_1.default {
    static level() {
        return 8;
    }
}
exports.Deity = Deity;
//# sourceMappingURL=Difficulties.js.map