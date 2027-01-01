"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.knownProcess = exports.processTable = void 0;
const Processes = require("./Processes");
const processes_1 = require("../tables/processes");
const advanceTable_1 = require("../science/advanceTable");
const classes = {
    Culture: Processes.CultureProcess,
    Research: Processes.ResearchProcess,
    Wealth: Processes.Wealth,
};
/** Each process, with the advance it needs. */
exports.processTable = processes_1.processes.map((entry) => ({
    advance: (0, advanceTable_1.advanceOf)(entry.techPrereq),
    entry,
    process: classes[entry.key],
}));
/** What `item` is, if it's a process. */
const knownProcess = (item) => { var _a; return (_a = exports.processTable.find(({ process }) => process === item)) !== null && _a !== void 0 ? _a : null; };
exports.knownProcess = knownProcess;
//# sourceMappingURL=processTable.js.map