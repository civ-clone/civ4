# civ4

Civilization IV's rules for civ-clone: Beyond the Sword, version 3.19. So far it has the tables they are built from,
the advances, the difficulty levels, the years, the world with its resources and improvements, units and their
promotions, buildings and cities, their culture and borders, its civilizations and leaders, the civics they govern by,
their religions, their great people and golden ages, and no game can be played with it yet.

`tables` has the numbers of the game's own rules files, made by `tools/make-tables.py` from a player's own copy:

```
python3 -I tools/make-tables.py "<the game's folder>" tables
npm run prettier:format
```

They are numbers, flags and short names. None of the game's prose, art, sound or city lists is here, and none may be
added. An entry leaves out whatever is none or nothing, what only draws or sounds, which jobs the original's own
computer players give each unit, and the prices of its Advanced Start. A file is read from Beyond the Sword's folder
first, then Warlords', then the original game's, as the game does.

## Not yet

- Air battles are to come: until then, aircraft go no further than a city, Fort or ship beside them. Executives and
  spies' missions, a Great Spy's too, wait for their own rules, and nuclear weapons for the Manhattan Project.
- A unit upgrades on its player's own land but not aboard a ship, where in the original it can there too.
- A submarine or stealth ship in a city that's taken is lost, where in the original one that nobody saw stays there.
- Pillaging gives no gold, and ships at sea can't stop it.
- A wonder somebody else has built first leaves nothing of what went into it. Nor does a city have the one specialist
  of any kind that the Statue of Liberty brings, or the National Park's for its preserves.
- What a city's resources bring is worked out from the roads, rivers and waters that join it to them, but ships don't
  blockade it, and nobody trades a resource away. Coal and Oil no city is joined to don't do for a Railroad beside
  them.
- War doesn't yet weigh on people, but for those who share a religion with who they fight.
- Leaders differ in what they're good at, but not yet in how the computer plays them. Computer players do nothing yet
  with their great people.
- What civics do for cottages, corporations, and for how soon people tire of war, is to come, and so is the specialist
  that Mercantilism brings. Nobody's asked to take up a civic or a religion by somebody else, and computer players
  don't yet take any up. Everything's prices are those of a game at Normal speed. Who goes first when a player can't
  pay their units is our own guess at what each is for, as the original's table of that isn't here. A city set to
  choose for itself while it makes Wealth goes on with that until something else is queued.
- Nobody's held off land for a while after a city there is taken, a unit that's sent home and has nowhere to go stays
  where it is, and a bombardment doesn't wear down what a city's walls or culture do for it.
- A Citizen somebody has chosen to leave idle can't be told from one with nothing to do, so goes to work once their
  city comes by land near enough to.
- What's been done of a thing that's put aside doesn't wear away, a Granary counts from the day it's built for all
  that's stored, and any city of one citizen is razed when it's taken.
- Units aboard a ship that sails don't heal, and Gunships can't get at the Workers in an enemy's city.
- What's been done of a job is its workers', and goes with the last of them, where in the original it's the tile's. An
  order to go somewhere by rail stops a little short of a whole turn's moves.
- What needs a project can't be built yet, nor can the Apostolic Palace, which has nothing yet to put to anybody.
- Whoever learns what a religion comes of before they've a city has it founded once they do, where in the original it's
  nobody's. Only those who don't fight go into another player's city, borders open or not, and a route ends there
  rather than going on through.
- Resources are laid for as many players as the game has by default on a world that size, as nobody has joined yet.
- No Great General comes of fighting, nobody has a great person or an advance for being first to learn something, and a
  corporation isn't founded.
- What a city has gathered beyond what a great person took stays as it was shared between the kinds, where in the
  original each kind's share begins again from nothing. Which kind is born goes by the points as they're gathered, so
  one of a golden age counts for two. Whatever's found out of an advance stays with it, but what's over of one goes
  into the next as it is, whatever helps with that one.
- What a golden age adds begins with the turn after the one it's begun in, so it's a turn longer without Anarchy than
  the original's. The Taj Mahal adds as many turns to one that's on as it would begin with, where the original adds one
  more.
