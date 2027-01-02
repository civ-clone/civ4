# civ4

Civilization IV's rules for civ-clone: Beyond the Sword, version 3.19. So far it has the tables they are built from,
the advances, the difficulty levels, the years, the world with its resources and improvements, units and their
promotions, buildings and cities, their culture and borders, its civilizations and leaders, the civics they govern by,
their religions, their great people and golden ages, the corporations they found, how a game begins and who's met in
it, what their leaders think of each other, the councils they sit in, the spies they send, who serves whom, what
befalls them, the barbarians, how people tire of war, score and the ways a game ends, and how computer players play it with
`@civ-clone/simple-ai-client`. No app offers it yet.

`tables` has the numbers of the game's own rules files, made by `tools/make-tables.py` from a player's own copy:

```
python3 -I tools/make-tables.py "<the game's folder>" tables
npm run prettier:format
```

They are numbers, flags and short names. None of the game's prose, art, sound or city lists is here, and none may be
added. An entry leaves out whatever is none or nothing, what only draws or sounds, and the prices of its
Advanced Start. A file is read from Beyond the Sword's folder
first, then Warlords', then the original game's, as the game does.

## Not yet

- Air battles are to come: until then, aircraft go no further than a city, Fort or ship beside them. A nuclear weapon
  that isn't going off goes no further than other aircraft.
- A unit upgrades on its player's own land but not aboard a ship, where in the original it can there too.
- A submarine or stealth ship in a city that's taken is lost, where in the original one that nobody saw stays there.
- Ships at sea can't stop somebody pillaging there.
- A wonder somebody else has built first leaves nothing of what went into it.
- What a city's resources bring is worked out from the roads, rivers and waters that join it to them, but ships don't
  blockade it, and nobody trades a resource away. Coal and Oil no city is joined to don't do for a Railroad beside
  them.
- How computer players settle, work their land, build, learn, and weigh a battle, a civic or a religion is ours, not
  the original's. They don't draft or hurry anything, or send anybody on a religion's
  missions. Nor do they weigh their odds by how far a unit can wear another down without beating it.
- What leaders think of each other, and how readily each goes to war, is by the game's own numbers. What counts for or
  against somebody and how it's reckoned, what it takes to choose each kind of war, and how long they get ready for
  one, keep at it and refuse to talk follow how the original goes about it. How much there is to gain by a war, and
  what peace costs, is ours. A person can be fought, too, in a game with
  [Deals](https://github.com/civ-clone/plugin-deals), where they can talk to a leader they've met and ask for peace.
  Without it computer players don't choose to, as there would be no way to end it: a war a person declares on one goes
  on, and doesn't keep it from others. They don't yet have allies, and what comes of those counts for nothing until
  they do. With Deals, what trade has been worth counts as the original has it, by what an add-on says each thing is
  worth: for somebody who gives more than they get, and against somebody who trades with whoever a leader likes least.
  That their borders are open to each other doesn't count as trade, as it does there. A leader has only so much gold
  for anybody, as there: more, the more people it has and the longer it has known them.
- One civilization can serve another, once whoever it's to serve knows Feudalism: having given in to them, or for their
  protection. What a vassal and whoever it serves are to each other (the wars and the peace they share, who goes onto
  whose land, what it does to their people's mood, their upkeep and their scores), when one goes free, and when a
  leader would sooner serve than stand alone follow how the original goes about it. Only computer players serve
  anybody, and they come to people to be taken in as they come about anything else. A computer player takes in whoever
  it's beating but for somebody with one city left, which is ours. Nobody can ask it of somebody yet, colonies don't
  part from who founded them, and a vassal doesn't pay tribute. Nor does whoever they serve get to go into their
  cities. Whoever all the rest serve has won by conquest. A vassal that a person takes over is its own again.
- Leaders come to people of their own accord: to ask for an advance, or for a religion or a civic to be taken up, a war
  joined or trade broken off with somebody, to demand gold or an advance, to give one, and to open borders. When, how
  often, in which order and what comes of the answer follow how the original goes about it. They don't demand maps or
  resources yet, or offer pacts, and what somebody is thought to have put by leaves out what their units' upgrades
  would cost. Saying nothing for a turn is a refusal. They demand nothing of a person who would have no way to end the
  war it may come to, as in a game without the Deals add-on, nor ask them to join one. Of each other they ask only for
  open borders and, with Deals, trades.
- What a computer player takes up is by what it does for them. Everything's prices are those of a game at Normal speed.
  Who goes first when a player can't pay their units is our own guess at what each is for, as the original's table of
  that isn't here. A city set to choose for itself while it makes Wealth goes on with that until something else is
  queued.
- How a computer player's army gathers, marches and brings a city's walls down is ours. It only goes where it can walk,
  so a war across the sea is fought by whoever happens to meet, and what it's about is forgotten on loading a game, when
  it gathers again.
- Nobody's held off land for a while after a city there is taken, and a unit that's sent home and has nowhere to go stays
  where it is.
- A Citizen somebody has chosen to leave idle can't be told from one with nothing to do, so goes to work once their
  city comes by land near enough to.
- What's been done of a thing that's put aside doesn't wear away, a Granary counts from the day it's built for all
  that's stored, and any city of one citizen is razed when it's taken.
- Units aboard a ship that sails don't heal, and Gunships can't get at the Workers in an enemy's city.
- What's been done of a job is its workers', and goes with the last of them, where in the original it's the tile's. An
  order to go somewhere by rail stops a little short of a whole turn's moves.
- What nuclear weapons do, to whom and who minds follows how the original goes about it, and so, roughly, does when a
  computer player makes one and where it's sent. One can't be wasted where there's nobody. How often the world warms,
  where and what comes of it follow how the original goes about it, too.
- Corporations are founded, spread, make what they make and are paid for as the original's are: how likely an Executive
  is to succeed, what they pay, which others they drive out, and what a branch costs a city. One that makes a resource
  makes it of what the city is brought, for it and the others there to use. What computer players think
  a branch is worth, when they have a great person found one or put up a shrine, and where they send Missionaries and
  Executives are ours. They send them only where they can walk, so not across the sea.
- Espionage points are gathered against each rival, spies go anywhere and carry out missions with them, and what each
  mission costs, what it does, how likely a spy is to be caught and what comes of that follow how the original goes
  about it. Nobody can destroy a part of somebody's spaceship, or pay to undo what a city has made when it has made
  nothing. Seeing what somebody researches, or into their cities, takes as many points as there, and what's seen of a
  city's land once stays seen. Which missions computer players go for, against whom and with how many spies are ours:
  they leave their friends alone, and do no harm to anybody at peace but to take advances or gold, or spread their
  culture. They never make a point of gathering more, nor use a Great Spy to.
- Events befall players, each with something to choose between. Which of them a game has, how often one comes up and
  for whom, what each asks for, what each choice costs and does, and what may follow from it, go by the game's own
  tables and follow how the original goes about it. So does what a computer player chooses, but for what each thing is
  worth, which is ours. Those the original has code of its own for aren't here yet, such as storms and earthquakes, and
  nor are quests. What needs the ruins of a city never happens, as none are left. A person's turn can end while they
  think about it, and somebody who says nothing for two turns has it settled for them, as a computer player would.
- The United Nations and the Apostolic Palace each have a council. When they sit, who has a vote and how many, what can
  be put to them, what it takes to carry it and what comes of that, and how computer players vote, follow how the
  original goes about it. They don't put a pact to anybody, as there are none yet. Anybody can be the one that trade is
  to be broken off with, or a war is for, who has no say there or has lost it: in the original whoever it's against has
  to agree to it, so it's never somebody with a vote. Somebody who says nothing for two turns hasn't voted. If whoever
  holds the Apostolic Palace had no religion as it was built, its council waits for them to have one. Computer players
  may not vote quite as the original's would, as how well a civic suits them and what a peace is worth are ours.
- When a computer player's spaceship leaves follows how the original goes about it: once it's sure to arrive, or while
  it might beat one that's on its way. Which of its parts they build first, and how much they want the Internet, is
  ours. Of two ships due at once the one whose player comes first arrives, where in the original it's either.
- Whoever learns what a religion comes of before they've a city has it founded once they do, where in the original it's
  nobody's. Only those who don't fight go into another player's city, borders open or not, and a route ends there
  rather than going on through.
- Resources are laid for as many players as the game has by default on a world that size, as nobody has joined yet.
- What everybody else was finding out of an advance they're beaten to isn't put aside by computer players.
- What a city has gathered beyond what a great person took stays as it was shared between the kinds, where in the
  original each kind's share begins again from nothing. Which kind is born goes by the points as they're gathered, so
  one of a golden age counts for two. Whatever's found out of an advance stays with it, but what's over of one goes
  into the next as it is, whatever helps with that one.
- What a golden age adds begins with the turn after the one it's begun in, so it's a turn longer without Anarchy than
  the original's. The Taj Mahal adds as many turns to one that's on as it would begin with, where the original adds one
  more.
- Somewhere to start is chosen for what's around it and how far it is from everybody else, but the land there isn't
  changed to make one start as good as another, and there's no Earth to play on.
- Everybody chooses where to start in the order they join, a person first as a rule, whatever the level.
- Nobody comes out of a village's ambush straight into a city, even an empty one, as they can in the original.
- A village that somebody's borders reach stays there until a unit of theirs goes in. A unit on a hill or a mountain
  sees a tile further whatever is in the way, and woods and hills hide nothing.
- A mine that's worked never turns up a resource nobody knew of.
- Where a barbarians' city goes is chosen by what's around it, as a start is, and its name is from a list of our own.
- A game can be won by conquest, a spaceship, domination, culture or the best score when time's up. The United
  Nations are to come. A civilization with units and no city still stands in the way of a conquest. Land counts to a
  score as soon as it's held, where the original waits twenty turns, and of two with the same score at the end one
  wins.
