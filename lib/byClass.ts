type AnyClass = abstract new (...args: any[]) => object;

/**
 * Finds the one of `entries` a thing belongs to, by its class or one that extends it, or by the class itself. Nothing
 *  in a table moves, so it's only looked for once for each class: these are asked for thousands of times a turn.
 */
export const byClass = <Entry>(
  entries: readonly Entry[],
  classOf: (entry: Entry) => AnyClass
): ((thing: object) => Entry | null) => {
  const ofClass = new Map<unknown, Entry>(),
    ofThing = new Map<unknown, Entry | null>();

  entries.forEach((entry): void => {
    if (!ofClass.has(classOf(entry))) {
      ofClass.set(classOf(entry), entry);
    }
  });

  return (thing) => {
    if (typeof thing === 'function') {
      return ofClass.get(thing) ?? null;
    }

    let found = ofThing.get(thing.constructor);

    if (found === undefined) {
      found = entries.find((entry) => thing instanceof classOf(entry)) ?? null;
      ofThing.set(thing.constructor, found);
    }

    return found;
  };
};

export default byClass;
