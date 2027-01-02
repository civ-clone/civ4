import MayNegotiate from '@civ-clone/library-diplomacy/Rules/Player/MayNegotiate';
/**
 * Nobody's units stop to talk: leaders are spoken to when a player wants to, which is for a `MayOpenTalks` rule to say, and
 *  computer players settle things between themselves.
 */
export declare const getRules: () => MayNegotiate[];
export default getRules;
