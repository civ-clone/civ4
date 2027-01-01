# civ4

Civilization IV's rules for civ-clone: Beyond the Sword, version 3.19. So far it has the tables they are built from, the
advances, the difficulty levels, and the world with its resources and improvements, and no game can be played with it yet.

`tables` has the numbers of the game's own rules files, made by `tools/make-tables.py` from a player's own copy:

```
python3 -I tools/make-tables.py "<the game's folder>" tables
npm run prettier:format
```

They are numbers, flags and short names. None of the game's prose, art, sound or city lists is here, and none may be added.
An entry leaves out whatever is none or nothing, what only draws or sounds, which jobs the original's own computer players
give each unit, and the prices of its Advanced Start. A file is read from Beyond the Sword's folder first, then Warlords', then
the original game's, as the game does.

## Not yet

- A Railroad needs Coal or Oil as well as its advance, which waits for cities and their trade.
- Units fight, learn and heal, but aren't given orders yet: how they move, what they may be told to do, what a city needs to
  build one, upgrades and air battles are to come. Missionaries, executives, spies' missions and Great People wait for
  their own rules.
- Clearing woods or fallout with nothing built in their place waits for the units that do it.
- Resources are laid for as many players as the game has by default on a world that size, as nobody has joined yet.
