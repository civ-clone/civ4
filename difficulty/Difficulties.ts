import Difficulty from '@civ-clone/core-difficulty/Difficulty';

// Civilization IV's nine levels, in their order, each its place in `tables/difficulties`. None of the shared levels of
//  the same names is in the same place.

export class Settler extends Difficulty {
  static level(): number {
    return 0;
  }
}

export class Chieftain extends Difficulty {
  static level(): number {
    return 1;
  }
}

export class Warlord extends Difficulty {
  static level(): number {
    return 2;
  }
}

export class Noble extends Difficulty {
  static level(): number {
    return 3;
  }
}

export class Prince extends Difficulty {
  static level(): number {
    return 4;
  }
}

export class Monarch extends Difficulty {
  static level(): number {
    return 5;
  }
}

export class Emperor extends Difficulty {
  static level(): number {
    return 6;
  }
}

export class Immortal extends Difficulty {
  static level(): number {
    return 7;
  }
}

export class Deity extends Difficulty {
  static level(): number {
    return 8;
  }
}
