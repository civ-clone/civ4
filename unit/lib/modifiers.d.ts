import { Game } from '@civ-clone/core-game';
import { PromotionEntry } from '../../tables/promotions';
import Unit from '@civ-clone/core-unit/Unit';
export type CombatGame = Pick<
  Game,
  | 'cities'
  | 'cityImprovements'
  | 'clients'
  | 'difficulty'
  | 'extension'
  | 'playerResearch'
  | 'strategyNotes'
  | 'terrainFeatures'
  | 'tileImprovements'
  | 'turn'
  | 'unitImprovements'
>;
/** Something that helps or hinders in a battle, by name, in percent. */
export type Modifier = [name: string, percent: number];
type NumberIn<Entry> = {
  [key in keyof Entry]-?: Exclude<Entry[key], undefined> extends number
    ? key
    : never;
}[keyof Entry];
/** What `unit`'s promotions add up to of `of`. */
export declare const promoted: (
  unit: Unit,
  of: NumberIn<PromotionEntry>,
  game: Pick<Game, 'unitImprovements'>
) => number;
/** Whether any of `unit`'s promotions has `of`. */
export declare const isPromoted: (
  unit: Unit,
  of:
    | 'alwaysHeal'
    | 'amphib'
    | 'blitz'
    | 'enemyRoute'
    | 'immuneToFirstStrikes'
    | 'river',
  game: Pick<Game, 'unitImprovements'>
) => boolean;
/** What `unit` has of its own for `of`, and from its promotions. */
export declare const ownAndPromoted: (
  unit: Unit,
  of: 'cityAttack' | 'cityDefense' | 'hillsDefense' | 'firstStrikes',
  game: Pick<Game, 'unitImprovements'>
) => number;
/** What `unit` has for itself wherever it fights, in percent. */
export declare const combatBonus: (
  unit: Unit,
  game: Pick<Game, 'unitImprovements'>
) => number;
/**
 * What helps `defender` where it stands, or hinders it, in percent, by name. Every one of them counts for the defender:
 *  what an attacker is good at takes from it. They're added together, so a defence of nothing can't be. With no
 *  `attacker`, for showing what a unit has, it's only what it has against anybody.
 */
export declare const defenceModifiers: (
  defender: Unit,
  attacker: Unit | null,
  game: CombatGame
) => Modifier[];
/** `strength` with `percent` more, or less: what takes from it divides, so that it's never nothing. */
export declare const modified: (strength: number, percent: number) => number;
/** `modifiers` all together. */
export declare const totalOf: (modifiers: Modifier[]) => number;
export {};
