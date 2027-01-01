import { Requirement } from '@civ-clone/core-requirement/Requirement';
/** What a city needs to train each unit. A rule each, made by `base-city-lifecycle`'s `deriveBuildRules`. */
export declare const trainingRequirements: Requirement[];
/** What each leads to, which only describes: which of them a player has is for `Rules/City/build`. */
export declare const replacedBy: Requirement[];
