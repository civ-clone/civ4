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
- What a city needs to build a unit, upgrades and air battles are to come: until then, aircraft go from tile to tile like
  anything else. Missionaries, executives, spies' missions and Great People wait for their own rules.
- Cleared woods give a city nothing until there are cities, pillaging gives no gold, and ships at sea can't stop it.
- Units aboard a ship that sails don't heal, those on somebody's land as peace is made aren't sent home, and Gunships
  can't get at the Workers in an enemy's city.
- What's been done of a job is its workers', and goes with the last of them, where in the original it's the tile's. An
  order to go somewhere by rail stops a little short of a whole turn's moves.
- Barbarians' cities build what nobody need have taught them, until barbarians learn. A new capital is chosen by its people
  and what it makes, not yet its culture, religions or great people, and a city that's given away keeps what it had.
- A city is won back by whoever founded it, whoever's culture it has most of.
- What needs a religion or a project can't be built yet.
- Resources are laid for as many players as the game has by default on a world that size, as nobody has joined yet.
