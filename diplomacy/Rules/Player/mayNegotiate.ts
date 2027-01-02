import Effect from '@civ-clone/core-rule/Effect';
import MayNegotiate from '@civ-clone/library-diplomacy/Rules/Player/MayNegotiate';

/**
 * Nobody's units stop to talk: leaders are spoken to when a player wants to, which is for a `MayOpenTalks` rule to say, and
 *  computer players settle things between themselves.
 */
export const getRules = (): MayNegotiate[] => [
  new MayNegotiate(
    'civ4-diplomacy:player/may-negotiate/not-by-meeting',
    new Effect((): boolean => false)
  ),
];

export default getRules;
