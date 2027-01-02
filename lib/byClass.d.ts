type AnyClass = abstract new (...args: any[]) => object;
/**
 * Finds the one of `entries` a thing belongs to, by its class or one that extends it, or by the class itself. Nothing
 *  in a table moves, so it's only looked for once for each class: these are asked for thousands of times a turn.
 */
export declare const byClass: <Entry>(
  entries: readonly Entry[],
  classOf: (entry: Entry) => AnyClass
) => (thing: object) => Entry | null;
export default byClass;
