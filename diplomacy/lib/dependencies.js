"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dependenciesOf = void 0;
/** What the shared diplomacy reads of `game`. */
const dependenciesOf = (game) => ({
    cityRegistry: game.cities,
    clientRegistry: game.clients,
    interactionRegistry: game.interactions,
    landMassRegistry: game.landMasses,
    playerGovernmentRegistry: game.playerGovernments,
    playerRegistry: game.players,
    playerResearchRegistry: game.playerResearch,
    playerTreasuryRegistry: game.playerTreasuries,
    playerWorldRegistry: game.playerWorlds,
    ruleRegistry: game.rules,
    traitRegistry: game.traits,
    turn: game.turn,
    unitRegistry: game.units,
});
exports.dependenciesOf = dependenciesOf;
exports.default = exports.dependenciesOf;
//# sourceMappingURL=dependencies.js.map