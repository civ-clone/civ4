"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const advanceTable_1 = require("./advanceTable");
const AdvanceRegistry_1 = require("@civ-clone/core-science/AdvanceRegistry");
AdvanceRegistry_1.instance.register(...advanceTable_1.advanceTable.map(({ advance }) => advance));
//# sourceMappingURL=registerAdvances.js.map