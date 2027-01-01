"use strict";
// Made by tools/make-tables.py from Beyond the Sword 3.19: change that, not this.
Object.defineProperty(exports, "__esModule", { value: true });
exports.advances = void 0;
exports.advances = [
    {
        "key": "Mysticism",
        "name": "Mysticism",
        "cost": 50,
        "era": "Ancient",
        "asset": 8,
        "trade": true,
        "goodyTech": true,
        "flavors": {
            "Religion": 9,
            "Gold": 1,
            "Culture": 8,
            "Growth": 2
        }
    },
    {
        "key": "Meditation",
        "name": "Meditation",
        "cost": 80,
        "era": "Ancient",
        "asset": 8,
        "trade": true,
        "flavors": {
            "Religion": 10,
            "Science": 2,
            "Culture": 7
        },
        "orPrereqs": [
            "Mysticism"
        ]
    },
    {
        "key": "Polytheism",
        "name": "Polytheism",
        "cost": 100,
        "era": "Ancient",
        "asset": 8,
        "trade": true,
        "flavors": {
            "Religion": 10,
            "Culture": 9
        },
        "orPrereqs": [
            "Mysticism"
        ]
    },
    {
        "key": "Priesthood",
        "name": "Priesthood",
        "cost": 60,
        "era": "Ancient",
        "asset": 8,
        "trade": true,
        "goodyTech": true,
        "flavors": {
            "Religion": 10,
            "Production": 3,
            "Gold": 1,
            "Culture": 6
        },
        "orPrereqs": [
            "Meditation",
            "Polytheism"
        ]
    },
    {
        "key": "Monotheism",
        "name": "Monotheism",
        "cost": 120,
        "era": "Ancient",
        "asset": 8,
        "trade": true,
        "flavors": {
            "Religion": 10,
            "Science": 1,
            "Culture": 8
        },
        "orPrereqs": [
            "Polytheism"
        ],
        "andPrereqs": [
            "Masonry"
        ]
    },
    {
        "key": "Monarchy",
        "name": "Monarchy",
        "cost": 300,
        "era": "Classical",
        "asset": 16,
        "trade": true,
        "goodyTech": true,
        "flavors": {
            "Military": 3,
            "Religion": 4,
            "Production": 3,
            "Gold": 2,
            "Culture": 9
        },
        "orPrereqs": [
            "Priesthood",
            "Monotheism"
        ]
    },
    {
        "key": "Literature",
        "name": "Literature",
        "cost": 200,
        "era": "Classical",
        "asset": 16,
        "trade": true,
        "goodyTech": true,
        "flavors": {
            "Military": 3,
            "Religion": 4,
            "Culture": 10
        },
        "orPrereqs": [
            "Aesthetics"
        ],
        "andPrereqs": [
            "Polytheism"
        ]
    },
    {
        "key": "CodeOfLaws",
        "name": "Code of Laws",
        "cost": 350,
        "era": "Classical",
        "asset": 16,
        "trade": true,
        "flavors": {
            "Military": 2,
            "Religion": 7,
            "Production": 3,
            "Gold": 5,
            "Growth": 4
        },
        "orPrereqs": [
            "Priesthood",
            "Currency"
        ],
        "andPrereqs": [
            "Writing"
        ]
    },
    {
        "key": "Drama",
        "name": "Drama",
        "cost": 300,
        "era": "Classical",
        "asset": 16,
        "trade": true,
        "goodyTech": true,
        "commerceFlexible": {
            "culture": 1
        },
        "flavors": {
            "Religion": 2,
            "Science": 2,
            "Culture": 10,
            "Growth": 4
        },
        "orPrereqs": [
            "Aesthetics"
        ]
    },
    {
        "key": "Feudalism",
        "name": "Feudalism",
        "aiTradeModifier": 10,
        "cost": 700,
        "era": "Medieval",
        "asset": 24,
        "trade": true,
        "vassalTrading": true,
        "flavors": {
            "Military": 5,
            "Production": 6,
            "Culture": 2
        },
        "orPrereqs": [
            "Monarchy"
        ],
        "andPrereqs": [
            "Writing"
        ]
    },
    {
        "key": "Theology",
        "name": "Theology",
        "cost": 500,
        "era": "Medieval",
        "asset": 24,
        "trade": true,
        "flavors": {
            "Religion": 10,
            "Science": 2,
            "Culture": 6
        },
        "orPrereqs": [
            "Monotheism"
        ],
        "andPrereqs": [
            "Writing"
        ]
    },
    {
        "key": "Music",
        "name": "Music",
        "cost": 600,
        "era": "Medieval",
        "firstFreeUnitClass": "GreatArtist",
        "asset": 24,
        "trade": true,
        "goodyTech": true,
        "flavors": {
            "Military": 1,
            "Religion": 3,
            "Science": 2,
            "Culture": 10
        },
        "orPrereqs": [
            "Literature",
            "Drama"
        ],
        "andPrereqs": [
            "Mathematics"
        ]
    },
    {
        "key": "CivilService",
        "name": "Civil Service",
        "cost": 800,
        "era": "Medieval",
        "asset": 24,
        "trade": true,
        "irrigation": true,
        "flavors": {
            "Military": 3,
            "Religion": 6,
            "Production": 2,
            "Gold": 2,
            "Science": 2,
            "Culture": 1,
            "Growth": 4
        },
        "orPrereqs": [
            "CodeOfLaws",
            "Feudalism"
        ],
        "andPrereqs": [
            "Mathematics"
        ]
    },
    {
        "key": "Guilds",
        "name": "Guilds",
        "aiTradeModifier": 10,
        "cost": 1000,
        "era": "Medieval",
        "asset": 24,
        "powerRating": 8,
        "trade": true,
        "flavors": {
            "Military": 2,
            "Production": 5,
            "Gold": 2,
            "Culture": 1
        },
        "orPrereqs": [
            "Machinery"
        ],
        "andPrereqs": [
            "Feudalism"
        ]
    },
    {
        "key": "DivineRight",
        "name": "Divine Right",
        "cost": 1200,
        "era": "Medieval",
        "asset": 24,
        "trade": true,
        "flavors": {
            "Religion": 10,
            "Production": 1,
            "Gold": 1,
            "Culture": 8
        },
        "andPrereqs": [
            "Theology",
            "Monarchy"
        ]
    },
    {
        "key": "Nationalism",
        "name": "Nationalism",
        "cost": 1800,
        "era": "Renaissance",
        "asset": 32,
        "trade": true,
        "flavors": {
            "Military": 3,
            "Production": 2,
            "Gold": 1,
            "Culture": 6,
            "Growth": 3
        },
        "orPrereqs": [
            "DivineRight",
            "Philosophy"
        ],
        "andPrereqs": [
            "CivilService"
        ]
    },
    {
        "key": "MilitaryTradition",
        "name": "Military Tradition",
        "aiTradeModifier": 10,
        "cost": 2000,
        "era": "Renaissance",
        "asset": 32,
        "trade": true,
        "defensivePactTrading": true,
        "flavors": {
            "Military": 10,
            "Culture": 3,
            "Growth": 1
        },
        "orPrereqs": [
            "Nationalism"
        ],
        "andPrereqs": [
            "Music"
        ]
    },
    {
        "key": "Constitution",
        "name": "Constitution",
        "cost": 2000,
        "era": "Renaissance",
        "asset": 32,
        "trade": true,
        "flavors": {
            "Production": 3,
            "Gold": 4,
            "Culture": 2,
            "Growth": 2
        },
        "orPrereqs": [
            "Nationalism"
        ],
        "andPrereqs": [
            "CodeOfLaws"
        ]
    },
    {
        "key": "Liberalism",
        "name": "Liberalism",
        "cost": 1400,
        "era": "Renaissance",
        "firstFreeTechs": 1,
        "asset": 32,
        "trade": true,
        "flavors": {
            "Religion": 1,
            "Science": 4,
            "Culture": 5
        },
        "orPrereqs": [
            "Education"
        ],
        "andPrereqs": [
            "Philosophy"
        ]
    },
    {
        "key": "Democracy",
        "name": "Democracy",
        "cost": 2800,
        "era": "Renaissance",
        "asset": 32,
        "trade": true,
        "flavors": {
            "Science": 2,
            "Culture": 4
        },
        "orPrereqs": [
            "Constitution"
        ],
        "andPrereqs": [
            "PrintingPress"
        ]
    },
    {
        "key": "Corporation",
        "name": "Corporation",
        "cost": 1600,
        "era": "Renaissance",
        "tradeRoutes": 1,
        "asset": 32,
        "trade": true,
        "flavors": {
            "Military": 3,
            "Production": 4,
            "Gold": 8,
            "Science": 2
        },
        "orPrereqs": [
            "Economics"
        ],
        "andPrereqs": [
            "Constitution"
        ]
    },
    {
        "key": "Fascism",
        "name": "Fascism",
        "cost": 2400,
        "era": "Industrial",
        "firstFreeUnitClass": "GreatGeneral",
        "asset": 40,
        "trade": true,
        "permanentAllianceTrading": true,
        "flavors": {
            "Military": 4,
            "Production": 6,
            "Gold": 2,
            "Culture": 1,
            "Growth": 2
        },
        "orPrereqs": [
            "AssemblyLine"
        ],
        "andPrereqs": [
            "Nationalism"
        ]
    },
    {
        "key": "Communism",
        "name": "Communism",
        "cost": 2800,
        "era": "Industrial",
        "firstFreeUnitClass": "GreatSpy",
        "asset": 40,
        "trade": true,
        "permanentAllianceTrading": true,
        "flavors": {
            "Production": 2,
            "Science": 2,
            "Culture": 3,
            "Growth": 1
        },
        "orPrereqs": [
            "ScientificMethod"
        ],
        "andPrereqs": [
            "Liberalism"
        ]
    },
    {
        "key": "MassMedia",
        "name": "Mass Media",
        "cost": 3600,
        "era": "Modern",
        "asset": 48,
        "trade": true,
        "flavors": {
            "Gold": 2,
            "Science": 1,
            "Culture": 9,
            "Growth": 1
        },
        "orPrereqs": [
            "Radio"
        ]
    },
    {
        "key": "Ecology",
        "name": "Ecology",
        "aiTradeModifier": 10,
        "cost": 5500,
        "era": "Modern",
        "asset": 48,
        "trade": true,
        "flavors": {
            "Production": 2,
            "Science": 5,
            "Growth": 1
        },
        "orPrereqs": [
            "Plastics",
            "Fission"
        ],
        "andPrereqs": [
            "Biology"
        ]
    },
    {
        "key": "Fishing",
        "name": "Fishing",
        "cost": 40,
        "era": "Ancient",
        "asset": 8,
        "trade": true,
        "goodyTech": true,
        "waterWork": true,
        "flavors": {
            "Production": 1,
            "Science": 3,
            "Culture": 2,
            "Growth": 8
        }
    },
    {
        "key": "TheWheel",
        "name": "The Wheel",
        "cost": 60,
        "era": "Ancient",
        "asset": 8,
        "powerRating": 4,
        "trade": true,
        "goodyTech": true,
        "flavors": {
            "Military": 2,
            "Production": 6,
            "Gold": 4,
            "Science": 8,
            "Growth": 3
        }
    },
    {
        "key": "Agriculture",
        "name": "Agriculture",
        "cost": 60,
        "era": "Ancient",
        "asset": 8,
        "trade": true,
        "goodyTech": true,
        "flavors": {
            "Production": 3,
            "Gold": 2,
            "Science": 4,
            "Growth": 10
        }
    },
    {
        "key": "Pottery",
        "name": "Pottery",
        "cost": 80,
        "era": "Ancient",
        "asset": 8,
        "trade": true,
        "goodyTech": true,
        "flavors": {
            "Production": 2,
            "Gold": 3,
            "Culture": 5,
            "Growth": 9
        },
        "orPrereqs": [
            "Agriculture",
            "Fishing"
        ],
        "andPrereqs": [
            "TheWheel"
        ]
    },
    {
        "key": "Aesthetics",
        "name": "Aesthetics",
        "cost": 300,
        "era": "Classical",
        "asset": 10,
        "trade": true,
        "goodyTech": true,
        "flavors": {
            "Religion": 2,
            "Science": 6,
            "Culture": 8
        },
        "orPrereqs": [
            "Writing"
        ]
    },
    {
        "key": "Sailing",
        "name": "Sailing",
        "cost": 100,
        "era": "Ancient",
        "asset": 8,
        "powerRating": 2,
        "trade": true,
        "goodyTech": true,
        "terrainTrades": {
            "Coast": 1
        },
        "riverTrade": true,
        "flavors": {
            "Military": 1,
            "Gold": 3,
            "Science": 6,
            "Culture": 2,
            "Growth": 4
        },
        "orPrereqs": [
            "Fishing"
        ]
    },
    {
        "key": "Writing",
        "name": "Writing",
        "cost": 120,
        "era": "Ancient",
        "asset": 8,
        "trade": true,
        "goodyTech": true,
        "openBordersTrading": true,
        "flavors": {
            "Religion": 3,
            "Gold": 2,
            "Science": 10,
            "Culture": 6
        },
        "orPrereqs": [
            "Priesthood",
            "AnimalHusbandry",
            "Pottery"
        ]
    },
    {
        "key": "Mathematics",
        "name": "Mathematics",
        "cost": 250,
        "era": "Classical",
        "featureProductionModifier": 50,
        "asset": 16,
        "powerRating": 6,
        "trade": true,
        "goodyTech": true,
        "flavors": {
            "Military": 1,
            "Production": 1,
            "Gold": 2,
            "Science": 10
        },
        "orPrereqs": [
            "Writing"
        ]
    },
    {
        "key": "Alphabet",
        "name": "Alphabet",
        "cost": 300,
        "era": "Classical",
        "asset": 16,
        "powerRating": 4,
        "trade": true,
        "techTrading": true,
        "flavors": {
            "Religion": 2,
            "Science": 8,
            "Gold": 4
        },
        "orPrereqs": [
            "Writing"
        ]
    },
    {
        "key": "Calendar",
        "name": "Calendar",
        "cost": 350,
        "era": "Classical",
        "asset": 16,
        "trade": true,
        "goodyTech": true,
        "flavors": {
            "Religion": 1,
            "Production": 2,
            "Gold": 1,
            "Science": 6,
            "Growth": 1
        },
        "orPrereqs": [
            "Mathematics"
        ],
        "andPrereqs": [
            "Sailing"
        ]
    },
    {
        "key": "Currency",
        "name": "Currency",
        "cost": 400,
        "era": "Classical",
        "tradeRoutes": 1,
        "asset": 16,
        "trade": true,
        "goodyTech": true,
        "goldTrading": true,
        "flavors": {
            "Production": 2,
            "Gold": 10,
            "Growth": 3
        },
        "orPrereqs": [
            "Mathematics",
            "Alphabet"
        ]
    },
    {
        "key": "Philosophy",
        "name": "Philosophy",
        "cost": 800,
        "era": "Medieval",
        "asset": 24,
        "trade": true,
        "flavors": {
            "Religion": 3,
            "Science": 8,
            "Culture": 6
        },
        "orPrereqs": [
            "CodeOfLaws",
            "Drama"
        ],
        "andPrereqs": [
            "Meditation"
        ]
    },
    {
        "key": "Paper",
        "name": "Paper",
        "cost": 600,
        "era": "Medieval",
        "asset": 24,
        "trade": true,
        "mapTrading": true,
        "flavors": {
            "Religion": 2,
            "Gold": 3,
            "Science": 7,
            "Culture": 2
        },
        "orPrereqs": [
            "Theology",
            "CivilService"
        ]
    },
    {
        "key": "Banking",
        "name": "Banking",
        "cost": 700,
        "era": "Medieval",
        "asset": 24,
        "trade": true,
        "flavors": {
            "Production": 2,
            "Gold": 10
        },
        "orPrereqs": [
            "Guilds"
        ],
        "andPrereqs": [
            "Currency"
        ]
    },
    {
        "key": "Education",
        "name": "Education",
        "cost": 1800,
        "era": "Renaissance",
        "asset": 32,
        "trade": true,
        "flavors": {
            "Religion": 2,
            "Science": 9,
            "Culture": 4
        },
        "orPrereqs": [
            "Paper"
        ]
    },
    {
        "key": "PrintingPress",
        "name": "Printing Press",
        "cost": 1600,
        "era": "Renaissance",
        "asset": 32,
        "trade": true,
        "flavors": {
            "Religion": 3,
            "Gold": 2,
            "Science": 9,
            "Culture": 6
        },
        "orPrereqs": [
            "Paper"
        ],
        "andPrereqs": [
            "Machinery",
            "Alphabet"
        ]
    },
    {
        "key": "Economics",
        "name": "Economics",
        "cost": 1400,
        "era": "Renaissance",
        "firstFreeUnitClass": "Merchant",
        "asset": 32,
        "trade": true,
        "flavors": {
            "Production": 3,
            "Gold": 10,
            "Science": 2,
            "Growth": 3
        },
        "orPrereqs": [
            "Education"
        ],
        "andPrereqs": [
            "Banking"
        ]
    },
    {
        "key": "Astronomy",
        "name": "Astronomy",
        "cost": 2000,
        "era": "Renaissance",
        "asset": 32,
        "powerRating": 4,
        "trade": true,
        "goodyTech": true,
        "terrainTrades": {
            "Ocean": 1
        },
        "flavors": {
            "Science": 7,
            "Culture": 3,
            "Growth": 5
        },
        "andPrereqs": [
            "Calendar",
            "Optics"
        ]
    },
    {
        "key": "Chemistry",
        "name": "Chemistry",
        "cost": 1800,
        "era": "Renaissance",
        "asset": 32,
        "powerRating": 6,
        "trade": true,
        "flavors": {
            "Production": 3,
            "Science": 8
        },
        "orPrereqs": [
            "Gunpowder"
        ],
        "andPrereqs": [
            "Engineering"
        ]
    },
    {
        "key": "ScientificMethod",
        "name": "Scientific Method",
        "cost": 2400,
        "era": "Industrial",
        "asset": 40,
        "trade": true,
        "flavors": {
            "Production": 2,
            "Gold": 1,
            "Science": 10
        },
        "orPrereqs": [
            "Chemistry",
            "Astronomy"
        ],
        "andPrereqs": [
            "PrintingPress"
        ]
    },
    {
        "key": "Physics",
        "name": "Physics",
        "cost": 4000,
        "era": "Industrial",
        "firstFreeUnitClass": "GreatScientist",
        "asset": 40,
        "trade": true,
        "flavors": {
            "Military": 1,
            "Production": 2,
            "Science": 10
        },
        "orPrereqs": [
            "ScientificMethod"
        ],
        "andPrereqs": [
            "Astronomy"
        ]
    },
    {
        "key": "Biology",
        "name": "Biology",
        "cost": 3600,
        "era": "Industrial",
        "asset": 40,
        "trade": true,
        "ignoreIrrigation": true,
        "flavors": {
            "Science": 7,
            "Culture": 2,
            "Growth": 6
        },
        "orPrereqs": [
            "ScientificMethod"
        ],
        "andPrereqs": [
            "Chemistry"
        ]
    },
    {
        "key": "Medicine",
        "name": "Medicine",
        "cost": 4500,
        "era": "Industrial",
        "asset": 40,
        "trade": true,
        "flavors": {
            "Military": 1,
            "Production": 2,
            "Gold": 1,
            "Science": 6,
            "Growth": 8
        },
        "orPrereqs": [
            "Biology"
        ],
        "andPrereqs": [
            "Optics"
        ]
    },
    {
        "key": "Electricity",
        "name": "Electricity",
        "aiTradeModifier": 10,
        "cost": 4500,
        "era": "Industrial",
        "asset": 40,
        "trade": true,
        "flavors": {
            "Military": 1,
            "Production": 4,
            "Science": 7,
            "Growth": 2
        },
        "orPrereqs": [
            "Physics"
        ]
    },
    {
        "key": "Combustion",
        "name": "Combustion",
        "cost": 3600,
        "era": "Industrial",
        "asset": 40,
        "powerRating": 6,
        "trade": true,
        "flavors": {
            "Production": 9,
            "Science": 3,
            "Growth": 2
        },
        "orPrereqs": [
            "Railroad"
        ]
    },
    {
        "key": "Fission",
        "name": "Fission",
        "aiTradeModifier": 10,
        "cost": 5500,
        "era": "Industrial",
        "asset": 40,
        "powerRating": 8,
        "trade": true,
        "flavors": {
            "Military": 1,
            "Production": 3,
            "Science": 8
        },
        "orPrereqs": [
            "Electricity"
        ]
    },
    {
        "key": "Flight",
        "name": "Flight",
        "aiTradeModifier": 10,
        "cost": 5000,
        "era": "Modern",
        "asset": 48,
        "powerRating": 8,
        "trade": true,
        "flavors": {
            "Military": 4,
            "Production": 1,
            "Gold": 2,
            "Science": 7,
            "Growth": 3
        },
        "andPrereqs": [
            "Physics",
            "Combustion"
        ]
    },
    {
        "key": "AdvancedFlight",
        "name": "Advanced Flight",
        "aiTradeModifier": 10,
        "cost": 5000,
        "era": "Modern",
        "asset": 48,
        "powerRating": 10,
        "trade": true,
        "flavors": {
            "Military": 5,
            "Science": 5
        },
        "orPrereqs": [
            "Flight"
        ],
        "andPrereqs": [
            "Satellites"
        ]
    },
    {
        "key": "Plastics",
        "name": "Plastics",
        "cost": 7000,
        "era": "Modern",
        "asset": 48,
        "trade": true,
        "flavors": {
            "Military": 2,
            "Production": 6,
            "Science": 3
        },
        "orPrereqs": [
            "Industrialism"
        ],
        "andPrereqs": [
            "Combustion"
        ]
    },
    {
        "key": "Composites",
        "name": "Composites",
        "aiTradeModifier": 10,
        "cost": 7500,
        "era": "Modern",
        "asset": 48,
        "powerRating": 5,
        "trade": true,
        "flavors": {
            "Military": 8,
            "Science": 3
        },
        "orPrereqs": [
            "Plastics"
        ],
        "andPrereqs": [
            "Satellites"
        ]
    },
    {
        "key": "Stealth",
        "name": "Stealth",
        "aiTradeModifier": 10,
        "cost": 8000,
        "era": "Future",
        "asset": 48,
        "powerRating": 5,
        "trade": true,
        "flavors": {
            "Military": 8,
            "Science": 3
        },
        "orPrereqs": [
            "AdvancedFlight"
        ],
        "andPrereqs": [
            "Composites"
        ]
    },
    {
        "key": "Genetics",
        "name": "Genetics",
        "aiTradeModifier": 10,
        "cost": 7000,
        "era": "Future",
        "health": 3,
        "asset": 48,
        "trade": true,
        "flavors": {
            "Production": 3,
            "Science": 7,
            "Growth": 10
        },
        "orPrereqs": [
            "Superconductors"
        ],
        "andPrereqs": [
            "Medicine"
        ]
    },
    {
        "key": "FiberOptics",
        "name": "Fiber Optics",
        "aiTradeModifier": 10,
        "cost": 7500,
        "era": "Modern",
        "asset": 48,
        "trade": true,
        "flavors": {
            "Production": 1,
            "Science": 9
        },
        "orPrereqs": [
            "Computers",
            "Laser"
        ]
    },
    {
        "key": "Fusion",
        "name": "Fusion",
        "aiTradeModifier": 10,
        "cost": 8000,
        "era": "Future",
        "firstFreeUnitClass": "GreatEngineer",
        "asset": 48,
        "trade": true,
        "flavors": {
            "Production": 3,
            "Science": 8
        },
        "orPrereqs": [
            "FiberOptics"
        ],
        "andPrereqs": [
            "Fission"
        ]
    },
    {
        "key": "Hunting",
        "name": "Hunting",
        "cost": 40,
        "era": "Ancient",
        "asset": 8,
        "powerRating": 2,
        "trade": true,
        "goodyTech": true,
        "flavors": {
            "Military": 6,
            "Production": 1,
            "Science": 2,
            "Culture": 1,
            "Growth": 7
        }
    },
    {
        "key": "Mining",
        "name": "Mining",
        "cost": 50,
        "era": "Ancient",
        "asset": 8,
        "powerRating": 2,
        "trade": true,
        "goodyTech": true,
        "flavors": {
            "Production": 8,
            "Gold": 5,
            "Science": 3
        }
    },
    {
        "key": "Archery",
        "name": "Archery",
        "aiTradeModifier": 10,
        "cost": 60,
        "era": "Ancient",
        "asset": 8,
        "powerRating": 6,
        "trade": true,
        "goodyTech": true,
        "flavors": {
            "Military": 10,
            "Science": 2,
            "Culture": 2
        },
        "orPrereqs": [
            "Hunting"
        ]
    },
    {
        "key": "Masonry",
        "name": "Masonry",
        "cost": 80,
        "era": "Ancient",
        "asset": 8,
        "trade": true,
        "goodyTech": true,
        "flavors": {
            "Military": 3,
            "Religion": 8,
            "Production": 6,
            "Science": 4,
            "Culture": 2
        },
        "orPrereqs": [
            "Mining",
            "Mysticism"
        ]
    },
    {
        "key": "AnimalHusbandry",
        "name": "Animal Husbandry",
        "cost": 100,
        "era": "Ancient",
        "asset": 8,
        "powerRating": 2,
        "trade": true,
        "goodyTech": true,
        "flavors": {
            "Military": 3,
            "Religion": 1,
            "Production": 4,
            "Science": 2,
            "Culture": 1,
            "Growth": 9
        },
        "orPrereqs": [
            "Hunting",
            "Agriculture"
        ]
    },
    {
        "key": "BronzeWorking",
        "name": "Bronze Working",
        "cost": 120,
        "era": "Ancient",
        "asset": 8,
        "powerRating": 8,
        "trade": true,
        "goodyTech": true,
        "flavors": {
            "Military": 6,
            "Production": 5,
            "Science": 4,
            "Culture": 1
        },
        "orPrereqs": [
            "Mining"
        ]
    },
    {
        "key": "HorsebackRiding",
        "name": "Horseback Riding",
        "aiTradeModifier": 10,
        "cost": 250,
        "era": "Classical",
        "asset": 8,
        "powerRating": 10,
        "trade": true,
        "goodyTech": true,
        "flavors": {
            "Military": 8,
            "Production": 1,
            "Gold": 1,
            "Science": 1,
            "Culture": 5
        },
        "orPrereqs": [
            "AnimalHusbandry"
        ]
    },
    {
        "key": "IronWorking",
        "name": "Iron Working",
        "cost": 200,
        "era": "Classical",
        "asset": 16,
        "powerRating": 10,
        "trade": true,
        "goodyTech": true,
        "flavors": {
            "Military": 7,
            "Production": 8,
            "Science": 5,
            "Growth": 6
        },
        "orPrereqs": [
            "BronzeWorking"
        ]
    },
    {
        "key": "MetalCasting",
        "name": "Metal Casting",
        "cost": 450,
        "era": "Classical",
        "asset": 16,
        "powerRating": 4,
        "trade": true,
        "goodyTech": true,
        "flavors": {
            "Military": 7,
            "Production": 9,
            "Gold": 6,
            "Science": 5,
            "Culture": 2
        },
        "orPrereqs": [
            "BronzeWorking"
        ],
        "andPrereqs": [
            "Pottery"
        ]
    },
    {
        "key": "Compass",
        "name": "Compass",
        "cost": 400,
        "era": "Classical",
        "asset": 16,
        "powerRating": 4,
        "trade": true,
        "goodyTech": true,
        "flavors": {
            "Military": 2,
            "Gold": 1,
            "Science": 7,
            "Growth": 4
        },
        "orPrereqs": [
            "IronWorking"
        ],
        "andPrereqs": [
            "Sailing"
        ]
    },
    {
        "key": "Construction",
        "name": "Construction",
        "cost": 350,
        "era": "Classical",
        "asset": 16,
        "powerRating": 4,
        "trade": true,
        "goodyTech": true,
        "bridgeBuilding": true,
        "flavors": {
            "Military": 2,
            "Religion": 1,
            "Production": 6,
            "Science": 2,
            "Culture": 1,
            "Growth": 2
        },
        "orPrereqs": [
            "Mathematics"
        ],
        "andPrereqs": [
            "Masonry"
        ]
    },
    {
        "key": "Machinery",
        "name": "Machinery",
        "aiTradeModifier": 10,
        "cost": 700,
        "era": "Medieval",
        "asset": 24,
        "powerRating": 8,
        "trade": true,
        "flavors": {
            "Military": 6,
            "Production": 10,
            "Gold": 2,
            "Science": 4
        },
        "orPrereqs": [
            "MetalCasting"
        ]
    },
    {
        "key": "Engineering",
        "name": "Engineering",
        "cost": 1000,
        "era": "Medieval",
        "asset": 24,
        "trade": true,
        "flavors": {
            "Military": 2,
            "Production": 8,
            "Science": 5,
            "Growth": 7
        },
        "orPrereqs": [
            "Construction"
        ],
        "andPrereqs": [
            "Machinery"
        ]
    },
    {
        "key": "Optics",
        "name": "Optics",
        "cost": 600,
        "era": "Medieval",
        "asset": 24,
        "trade": true,
        "extraWaterSeeFrom": true,
        "flavors": {
            "Military": 3,
            "Production": 3,
            "Science": 8,
            "Growth": 2
        },
        "orPrereqs": [
            "Compass"
        ],
        "andPrereqs": [
            "Machinery"
        ]
    },
    {
        "key": "Gunpowder",
        "name": "Gunpowder",
        "aiTradeModifier": 10,
        "cost": 1200,
        "era": "Renaissance",
        "asset": 32,
        "powerRating": 12,
        "trade": true,
        "flavors": {
            "Military": 9,
            "Production": 4,
            "Science": 4
        },
        "orPrereqs": [
            "Guilds",
            "Education"
        ]
    },
    {
        "key": "ReplaceableParts",
        "name": "Replaceable Parts",
        "cost": 1800,
        "era": "Renaissance",
        "asset": 32,
        "trade": true,
        "flavors": {
            "Military": 5,
            "Production": 8,
            "Gold": 2,
            "Science": 1
        },
        "orPrereqs": [
            "PrintingPress"
        ],
        "andPrereqs": [
            "Banking"
        ]
    },
    {
        "key": "MilitaryScience",
        "name": "Military Science",
        "cost": 2000,
        "era": "Renaissance",
        "asset": 32,
        "powerRating": 12,
        "trade": true,
        "flavors": {
            "Military": 10,
            "Science": 3
        },
        "orPrereqs": [
            "Chemistry"
        ]
    },
    {
        "key": "Rifling",
        "name": "Rifling",
        "aiTradeModifier": 10,
        "cost": 2400,
        "era": "Renaissance",
        "asset": 32,
        "powerRating": 12,
        "trade": true,
        "flavors": {
            "Military": 10,
            "Production": 1,
            "Science": 1
        },
        "orPrereqs": [
            "ReplaceableParts"
        ],
        "andPrereqs": [
            "Gunpowder"
        ]
    },
    {
        "key": "SteamPower",
        "name": "Steam Power",
        "cost": 3200,
        "era": "Industrial",
        "workerSpeedModifier": 50,
        "asset": 40,
        "trade": true,
        "flavors": {
            "Military": 4,
            "Production": 8,
            "Gold": 1,
            "Science": 5,
            "Growth": 3
        },
        "orPrereqs": [
            "ReplaceableParts"
        ],
        "andPrereqs": [
            "Chemistry"
        ]
    },
    {
        "key": "Steel",
        "name": "Steel",
        "aiTradeModifier": 10,
        "cost": 2800,
        "era": "Industrial",
        "asset": 40,
        "powerRating": 4,
        "trade": true,
        "flavors": {
            "Military": 6,
            "Production": 8,
            "Growth": 2
        },
        "orPrereqs": [
            "Chemistry"
        ],
        "andPrereqs": [
            "IronWorking"
        ]
    },
    {
        "key": "AssemblyLine",
        "name": "Assembly Line",
        "aiTradeModifier": 10,
        "cost": 5000,
        "era": "Industrial",
        "asset": 40,
        "powerRating": 8,
        "trade": true,
        "flavors": {
            "Military": 3,
            "Production": 10,
            "Growth": 3
        },
        "orPrereqs": [
            "SteamPower"
        ],
        "andPrereqs": [
            "Corporation"
        ]
    },
    {
        "key": "Railroad",
        "name": "Railroad",
        "aiTradeModifier": 10,
        "cost": 4500,
        "era": "Industrial",
        "asset": 40,
        "trade": true,
        "flavors": {
            "Military": 2,
            "Production": 7,
            "Gold": 3,
            "Culture": 1,
            "Growth": 4
        },
        "orPrereqs": [
            "Steel"
        ],
        "andPrereqs": [
            "SteamPower"
        ]
    },
    {
        "key": "Artillery",
        "name": "Artillery",
        "aiTradeModifier": 10,
        "cost": 4000,
        "era": "Industrial",
        "asset": 40,
        "powerRating": 10,
        "trade": true,
        "flavors": {
            "Military": 10,
            "Science": 1
        },
        "orPrereqs": [
            "Rifling"
        ],
        "andPrereqs": [
            "Physics",
            "Steel"
        ]
    },
    {
        "key": "Industrialism",
        "name": "Industrialism",
        "aiTradeModifier": 10,
        "cost": 6500,
        "era": "Industrial",
        "asset": 40,
        "powerRating": 10,
        "trade": true,
        "flavors": {
            "Military": 2,
            "Production": 10,
            "Gold": 3,
            "Growth": 4
        },
        "orPrereqs": [
            "AssemblyLine"
        ],
        "andPrereqs": [
            "Electricity"
        ]
    },
    {
        "key": "Radio",
        "name": "Radio",
        "cost": 6000,
        "era": "Modern",
        "asset": 48,
        "powerRating": 4,
        "trade": true,
        "flavors": {
            "Military": 5,
            "Science": 3,
            "Culture": 9
        },
        "orPrereqs": [
            "Electricity"
        ]
    },
    {
        "key": "Refrigeration",
        "name": "Refrigeration",
        "cost": 4000,
        "era": "Modern",
        "asset": 48,
        "trade": true,
        "domainExtraMoves": {
            "Sea": 1
        },
        "flavors": {
            "Production": 2,
            "Science": 4,
            "Growth": 7
        },
        "orPrereqs": [
            "Electricity"
        ],
        "andPrereqs": [
            "Biology"
        ]
    },
    {
        "key": "Superconductors",
        "name": "Superconductors",
        "cost": 6500,
        "era": "Modern",
        "asset": 48,
        "trade": true,
        "flavors": {
            "Production": 2,
            "Science": 4
        },
        "orPrereqs": [
            "Refrigeration",
            "Computers"
        ]
    },
    {
        "key": "Computers",
        "name": "Computers",
        "cost": 6500,
        "era": "Modern",
        "asset": 48,
        "trade": true,
        "flavors": {
            "Production": 2,
            "Science": 9,
            "Culture": 3,
            "Military": 5
        },
        "orPrereqs": [
            "Radio"
        ],
        "andPrereqs": [
            "Plastics"
        ]
    },
    {
        "key": "Laser",
        "name": "Laser",
        "cost": 7000,
        "era": "Modern",
        "asset": 48,
        "powerRating": 10,
        "trade": true,
        "flavors": {
            "Science": 9,
            "Military": 5
        },
        "orPrereqs": [
            "Satellites"
        ],
        "andPrereqs": [
            "Plastics"
        ]
    },
    {
        "key": "Rocketry",
        "name": "Rocketry",
        "aiTradeModifier": 10,
        "cost": 5000,
        "era": "Modern",
        "asset": 48,
        "powerRating": 10,
        "trade": true,
        "flavors": {
            "Military": 8,
            "Science": 4
        },
        "orPrereqs": [
            "Flight",
            "Artillery"
        ],
        "andPrereqs": [
            "Rifling"
        ]
    },
    {
        "key": "Satellites",
        "name": "Satellites",
        "aiTradeModifier": 10,
        "cost": 6000,
        "era": "Modern",
        "asset": 48,
        "powerRating": 4,
        "trade": true,
        "mapVisible": true,
        "flavors": {
            "Military": 3,
            "Gold": 2,
            "Science": 7
        },
        "orPrereqs": [
            "Rocketry"
        ],
        "andPrereqs": [
            "Radio"
        ]
    },
    {
        "key": "Robotics",
        "name": "Robotics",
        "aiTradeModifier": 10,
        "cost": 8000,
        "era": "Modern",
        "asset": 48,
        "trade": true,
        "flavors": {
            "Military": 1,
            "Production": 8,
            "Science": 2,
            "Culture": 1
        },
        "orPrereqs": [
            "Computers"
        ]
    },
    {
        "key": "FutureTech",
        "name": "Future Tech",
        "cost": 10000,
        "era": "Future",
        "health": 1,
        "happiness": 1,
        "asset": 64,
        "repeat": true,
        "flavors": {
            "Military": 1,
            "Religion": 1,
            "Production": 1,
            "Gold": 1,
            "Science": 1,
            "Culture": 1
        },
        "orPrereqs": [
            "Genetics"
        ],
        "andPrereqs": [
            "Stealth"
        ]
    }
];
exports.default = exports.advances;
//# sourceMappingURL=advances.js.map