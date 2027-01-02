import Dependencies from '@civ-clone/base-diplomacy/lib/Dependencies';
import { Game } from '@civ-clone/core-game';

/** What the shared diplomacy reads of `game`. */
export const dependenciesOf = (game: Game): Dependencies => ({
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

export default dependenciesOf;
