"use strict";
// Made by tools/make-tables.py from Beyond the Sword 3.19: change that, not this.
Object.defineProperty(exports, "__esModule", { value: true });
exports.units = void 0;
exports.units = [
    {
        "key": "Lion",
        "name": "Lion",
        "class": "Lion",
        "domain": "Land",
        "animal": true,
        "noDefensiveBonus": true,
        "cost": -1,
        "moves": 1,
        "combat": 2,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "terrainNatives": {
            "Grassland": 1,
            "Plains": 1,
            "Desert": 1
        },
        "asset": 1,
        "powerRating": 1
    },
    {
        "key": "Bear",
        "name": "Bear",
        "class": "Bear",
        "domain": "Land",
        "animal": true,
        "noDefensiveBonus": true,
        "cost": -1,
        "moves": 1,
        "combat": 3,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "featureNatives": {
            "Forest": 1
        },
        "asset": 1,
        "powerRating": 1
    },
    {
        "key": "Panther",
        "name": "Panther",
        "class": "Panther",
        "domain": "Land",
        "animal": true,
        "noDefensiveBonus": true,
        "cost": -1,
        "moves": 2,
        "combat": 2,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "featureNatives": {
            "Jungle": 1
        },
        "asset": 1,
        "powerRating": 1
    },
    {
        "key": "Wolf",
        "name": "Wolf",
        "class": "Wolf",
        "domain": "Land",
        "animal": true,
        "noDefensiveBonus": true,
        "cost": -1,
        "moves": 2,
        "combat": 1,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "terrainNatives": {
            "Tundra": 1,
            "Ice": 1
        },
        "featureNatives": {
            "Forest": 1
        },
        "asset": 1,
        "powerRating": 1
    },
    {
        "key": "Settler",
        "name": "Settler",
        "class": "Settler",
        "capture": "Worker",
        "domain": "Land",
        "food": true,
        "found": true,
        "productionTraits": {
            "Imperialistic": 50
        },
        "moves": 2,
        "asset": 4
    },
    {
        "key": "Worker",
        "name": "Worker",
        "class": "Worker",
        "capture": "Worker",
        "domain": "Land",
        "food": true,
        "builds": {
            "Road": 1,
            "Railroad": 1,
            "Farm": 1,
            "Mine": 1,
            "Workshop": 1,
            "Lumbermill": 1,
            "Windmill": 1,
            "Watermill": 1,
            "Plantation": 1,
            "Quarry": 1,
            "Pasture": 1,
            "Camp": 1,
            "Well": 1,
            "Winery": 1,
            "Cottage": 1,
            "Fort": 1,
            "RemoveJungle": 1,
            "RemoveForest": 1,
            "ScrubFallout": 1,
            "ForestPreserve": 1
        },
        "productionTraits": {
            "Expansive": 25
        },
        "cost": 60,
        "moves": 2,
        "workRate": 100,
        "asset": 2
    },
    {
        "key": "FastWorker",
        "name": "Fast Worker",
        "class": "Worker",
        "capture": "Worker",
        "domain": "Land",
        "food": true,
        "builds": {
            "Road": 1,
            "Railroad": 1,
            "Farm": 1,
            "Mine": 1,
            "Workshop": 1,
            "Lumbermill": 1,
            "Windmill": 1,
            "Watermill": 1,
            "Plantation": 1,
            "Quarry": 1,
            "Pasture": 1,
            "Camp": 1,
            "Well": 1,
            "Winery": 1,
            "Cottage": 1,
            "Fort": 1,
            "RemoveJungle": 1,
            "RemoveForest": 1,
            "ScrubFallout": 1,
            "ForestPreserve": 1
        },
        "productionTraits": {
            "Expansive": 25
        },
        "cost": 60,
        "moves": 3,
        "workRate": 100,
        "asset": 2
    },
    {
        "key": "Scout",
        "name": "Scout",
        "class": "Scout",
        "special": "People",
        "combatType": "Recon",
        "domain": "Land",
        "noBadGoodies": true,
        "onlyDefensive": true,
        "militarySupport": true,
        "militaryProduction": true,
        "unitClassUpgrades": {
            "Explorer": 1
        },
        "prereqTech": "Hunting",
        "cost": 15,
        "moves": 2,
        "combat": 1,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "animalCombat": 100,
        "asset": 1
    },
    {
        "key": "Explorer",
        "name": "Explorer",
        "class": "Explorer",
        "special": "People",
        "combatType": "Recon",
        "domain": "Land",
        "noBadGoodies": true,
        "onlyDefensive": true,
        "militarySupport": true,
        "militaryProduction": true,
        "ignoreTerrainCost": true,
        "prereqTech": "Compass",
        "cost": 40,
        "moves": 2,
        "combat": 4,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "asset": 2,
        "powerRating": 2,
        "freePromotions": {
            "GuerillaI": 1,
            "WoodsmanI": 1
        }
    },
    {
        "key": "Spy",
        "name": "Spy",
        "class": "Spy",
        "special": "People",
        "domain": "Land",
        "rivalTerritory": true,
        "militarySupport": true,
        "spy": true,
        "counterSpy": true,
        "invisible": true,
        "prereqTech": "Alphabet",
        "flavors": {
            "Espionage": 1
        },
        "cost": 40,
        "moves": 1,
        "asset": 2,
        "freePromotions": {
            "Commando": 1
        }
    },
    {
        "key": "CerealMillsExecutive",
        "name": "Cereal Mills Executive",
        "class": "CerealMillsExecutive",
        "special": "People",
        "domain": "Land",
        "corporationSpreads": {
            "CerealMills": 40
        },
        "prereqCorporation": "CerealMills",
        "cost": 100,
        "moves": 2,
        "asset": 3
    },
    {
        "key": "SidsSushiExecutive",
        "name": "Sid's Sushi Executive",
        "class": "Executive2",
        "special": "People",
        "domain": "Land",
        "corporationSpreads": {
            "SidsSushiCo": 40
        },
        "prereqCorporation": "SidsSushiCo",
        "cost": 100,
        "moves": 2,
        "asset": 3
    },
    {
        "key": "StdEthanolExecutive",
        "name": "Std Ethanol Executive",
        "class": "StdEthanolExecutive",
        "special": "People",
        "domain": "Land",
        "corporationSpreads": {
            "StandardEthanol": 40
        },
        "prereqCorporation": "StandardEthanol",
        "cost": 100,
        "moves": 2,
        "asset": 3
    },
    {
        "key": "CreateConExecutive",
        "name": "CreateCon Executive",
        "class": "CreateConExecutive",
        "special": "People",
        "domain": "Land",
        "corporationSpreads": {
            "CreativeConstructions": 40
        },
        "prereqCorporation": "CreativeConstructions",
        "cost": 100,
        "moves": 2,
        "asset": 3
    },
    {
        "key": "MiningIncExecutive",
        "name": "Mining Inc Executive",
        "class": "MiningIncExecutive",
        "special": "People",
        "domain": "Land",
        "corporationSpreads": {
            "MiningInc": 40
        },
        "prereqCorporation": "MiningInc",
        "cost": 100,
        "moves": 2,
        "asset": 3
    },
    {
        "key": "AlumCoExecutive",
        "name": "AlumCo Executive",
        "class": "AlumCoExecutive",
        "special": "People",
        "domain": "Land",
        "corporationSpreads": {
            "AluminumCo": 40
        },
        "prereqCorporation": "AluminumCo",
        "cost": 100,
        "moves": 2,
        "asset": 3
    },
    {
        "key": "CivJewelsExecutive",
        "name": "Civ Jewels Executive",
        "class": "CivJewelsExecutive",
        "special": "People",
        "domain": "Land",
        "corporationSpreads": {
            "CivilizedJewelersInc": 40
        },
        "prereqCorporation": "CivilizedJewelersInc",
        "cost": 100,
        "moves": 2,
        "asset": 3
    },
    {
        "key": "JewishMissionary",
        "name": "Jewish Missionary",
        "class": "JewishMissionary",
        "special": "People",
        "domain": "Land",
        "religionSpreads": {
            "Judaism": 40
        },
        "prereqReligion": "Judaism",
        "prereqBuilding": "JewishMonastery",
        "cost": 40,
        "moves": 2,
        "asset": 2
    },
    {
        "key": "ChristianMissionary",
        "name": "Christian Missionary",
        "class": "ChristianMissionary",
        "special": "People",
        "domain": "Land",
        "religionSpreads": {
            "Christianity": 40
        },
        "prereqReligion": "Christianity",
        "prereqBuilding": "ChristianMonastery",
        "cost": 40,
        "moves": 2,
        "asset": 2
    },
    {
        "key": "IslamicMissionary",
        "name": "Islamic Missionary",
        "class": "IslamicMissionary",
        "special": "People",
        "domain": "Land",
        "religionSpreads": {
            "Islam": 40
        },
        "prereqReligion": "Islam",
        "prereqBuilding": "IslamicMonastery",
        "cost": 40,
        "moves": 2,
        "asset": 2
    },
    {
        "key": "HinduMissionary",
        "name": "Hindu Missionary",
        "class": "HinduMissionary",
        "special": "People",
        "domain": "Land",
        "religionSpreads": {
            "Hinduism": 40
        },
        "prereqReligion": "Hinduism",
        "prereqBuilding": "HinduMonastery",
        "cost": 40,
        "moves": 2,
        "asset": 2
    },
    {
        "key": "BuddhistMissionary",
        "name": "Buddhist Missionary",
        "class": "BuddhistMissionary",
        "special": "People",
        "domain": "Land",
        "religionSpreads": {
            "Buddhism": 40
        },
        "prereqReligion": "Buddhism",
        "prereqBuilding": "BuddhistMonastery",
        "cost": 40,
        "moves": 2,
        "asset": 2
    },
    {
        "key": "ConfucianMissionary",
        "name": "Confucian Missionary",
        "class": "ConfucianMissionary",
        "special": "People",
        "domain": "Land",
        "religionSpreads": {
            "Confucianism": 40
        },
        "prereqReligion": "Confucianism",
        "prereqBuilding": "ConfucianMonastery",
        "cost": 40,
        "moves": 2,
        "asset": 2
    },
    {
        "key": "TaoistMissionary",
        "name": "Taoist Missionary",
        "class": "TaoistMissionary",
        "special": "People",
        "domain": "Land",
        "religionSpreads": {
            "Taoism": 40
        },
        "prereqReligion": "Taoism",
        "prereqBuilding": "TaoistMonastery",
        "cost": 40,
        "moves": 2,
        "asset": 2
    },
    {
        "key": "Warrior",
        "name": "Warrior",
        "class": "Warrior",
        "combatType": "Melee",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "unitClassUpgrades": {
            "Axeman": 1,
            "Spearman": 1
        },
        "cost": 15,
        "moves": 1,
        "combat": 2,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "cityDefense": 25,
        "conscription": 1,
        "cultureGarrison": 3,
        "asset": 1,
        "powerRating": 2
    },
    {
        "key": "Quechua",
        "name": "Quechua",
        "class": "Warrior",
        "combatType": "Melee",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "unitClassUpgrades": {
            "Axeman": 1,
            "Spearman": 1,
            "Maceman": 1
        },
        "cost": 15,
        "moves": 1,
        "combat": 2,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "cityDefense": 25,
        "unitCombatMods": {
            "Archer": 100
        },
        "conscription": 1,
        "cultureGarrison": 3,
        "asset": 1,
        "powerRating": 2,
        "freePromotions": {
            "CombatI": 1
        }
    },
    {
        "key": "Swordsman",
        "name": "Swordsman",
        "class": "Swordsman",
        "combatType": "Melee",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "unitClassUpgrades": {
            "Maceman": 1
        },
        "prereqTech": "IronWorking",
        "bonusType": "Iron",
        "cost": 40,
        "moves": 1,
        "combat": 6,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "cityAttack": 10,
        "conscription": 1,
        "cultureGarrison": 5,
        "asset": 2,
        "powerRating": 6
    },
    {
        "key": "Jaguar",
        "name": "Jaguar",
        "class": "Swordsman",
        "combatType": "Melee",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "unitClassUpgrades": {
            "Maceman": 1
        },
        "prereqTech": "IronWorking",
        "cost": 35,
        "moves": 1,
        "combat": 5,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "cityAttack": 10,
        "conscription": 1,
        "cultureGarrison": 5,
        "asset": 2,
        "powerRating": 6,
        "freePromotions": {
            "WoodsmanI": 1
        }
    },
    {
        "key": "GallicWarrior",
        "name": "Gallic Warrior",
        "class": "Swordsman",
        "combatType": "Melee",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "unitClassUpgrades": {
            "Maceman": 1
        },
        "prereqTech": "IronWorking",
        "prereqBonuses": [
            "Copper",
            "Iron"
        ],
        "cost": 40,
        "moves": 1,
        "combat": 6,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "cityAttack": 10,
        "conscription": 1,
        "cultureGarrison": 5,
        "asset": 2,
        "powerRating": 6,
        "freePromotions": {
            "GuerillaI": 1
        }
    },
    {
        "key": "Praetorian",
        "name": "Praetorian",
        "class": "Swordsman",
        "combatType": "Melee",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "unitClassUpgrades": {
            "Maceman": 1,
            "Rifleman": 1,
            "Grenadier": 1
        },
        "prereqTech": "IronWorking",
        "bonusType": "Iron",
        "cost": 45,
        "moves": 1,
        "combat": 8,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "conscription": 1,
        "cultureGarrison": 5,
        "asset": 2,
        "powerRating": 8
    },
    {
        "key": "Axeman",
        "name": "Axeman",
        "class": "Axeman",
        "combatType": "Melee",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "unitClassUpgrades": {
            "Maceman": 1
        },
        "prereqTech": "BronzeWorking",
        "prereqBonuses": [
            "Copper",
            "Iron"
        ],
        "cost": 35,
        "moves": 1,
        "combat": 5,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "unitCombatMods": {
            "Melee": 50
        },
        "conscription": 2,
        "cultureGarrison": 4,
        "asset": 2,
        "powerRating": 6
    },
    {
        "key": "Phalanx",
        "name": "Phalanx",
        "class": "Axeman",
        "combatType": "Melee",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "unitClassUpgrades": {
            "Maceman": 1
        },
        "prereqTech": "BronzeWorking",
        "prereqBonuses": [
            "Copper",
            "Iron"
        ],
        "cost": 35,
        "moves": 1,
        "combat": 5,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "unitClassDefenseMods": {
            "Chariot": 100
        },
        "unitCombatMods": {
            "Melee": 50
        },
        "conscription": 2,
        "cultureGarrison": 4,
        "asset": 2,
        "powerRating": 6
    },
    {
        "key": "Vulture",
        "name": "Vulture",
        "class": "Axeman",
        "combatType": "Melee",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "unitClassUpgrades": {
            "Maceman": 1
        },
        "prereqTech": "BronzeWorking",
        "prereqBonuses": [
            "Copper",
            "Iron"
        ],
        "cost": 35,
        "moves": 1,
        "combat": 6,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "unitCombatMods": {
            "Melee": 25
        },
        "conscription": 2,
        "cultureGarrison": 4,
        "asset": 2,
        "powerRating": 6
    },
    {
        "key": "DogSoldier",
        "name": "Dog Soldier",
        "class": "Axeman",
        "combatType": "Melee",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "unitClassUpgrades": {
            "Maceman": 1
        },
        "prereqTech": "BronzeWorking",
        "cost": 35,
        "moves": 1,
        "combat": 4,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "unitCombatMods": {
            "Melee": 100
        },
        "conscription": 2,
        "cultureGarrison": 4,
        "asset": 2,
        "powerRating": 6
    },
    {
        "key": "Maceman",
        "name": "Maceman",
        "class": "Maceman",
        "combatType": "Melee",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "unitClassUpgrades": {
            "Rifleman": 1,
            "Grenadier": 1
        },
        "prereqTech": "CivilService",
        "techTypes": [
            "Machinery"
        ],
        "prereqBonuses": [
            "Copper",
            "Iron"
        ],
        "cost": 70,
        "moves": 1,
        "combat": 8,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "unitCombatMods": {
            "Melee": 50
        },
        "conscription": 3,
        "cultureGarrison": 6,
        "asset": 2,
        "powerRating": 9
    },
    {
        "key": "Samurai",
        "name": "Samurai",
        "class": "Maceman",
        "combatType": "Melee",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "unitClassUpgrades": {
            "Rifleman": 1,
            "Grenadier": 1
        },
        "prereqTech": "CivilService",
        "techTypes": [
            "Machinery"
        ],
        "bonusType": "Iron",
        "cost": 70,
        "moves": 1,
        "combat": 8,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "firstStrikes": 2,
        "unitCombatMods": {
            "Melee": 50
        },
        "conscription": 3,
        "cultureGarrison": 6,
        "asset": 2,
        "powerRating": 9,
        "freePromotions": {
            "DrillI": 1
        }
    },
    {
        "key": "Berserker",
        "name": "Berserker",
        "class": "Maceman",
        "combatType": "Melee",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "unitClassUpgrades": {
            "Rifleman": 1,
            "Grenadier": 1
        },
        "prereqTech": "CivilService",
        "techTypes": [
            "Machinery"
        ],
        "prereqBonuses": [
            "Copper",
            "Iron"
        ],
        "cost": 70,
        "moves": 1,
        "combat": 8,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "cityAttack": 10,
        "unitCombatMods": {
            "Melee": 50
        },
        "conscription": 3,
        "cultureGarrison": 6,
        "asset": 2,
        "powerRating": 10,
        "freePromotions": {
            "Amphibious": 1
        }
    },
    {
        "key": "Spearman",
        "name": "Spearman",
        "class": "Spearman",
        "combatType": "Melee",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "unitClassUpgrades": {
            "Pikeman": 1
        },
        "prereqTech": "Hunting",
        "prereqBonuses": [
            "Copper",
            "Iron"
        ],
        "cost": 35,
        "moves": 1,
        "combat": 4,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "unitCombatMods": {
            "Mounted": 100
        },
        "conscription": 2,
        "cultureGarrison": 4,
        "asset": 2,
        "powerRating": 4
    },
    {
        "key": "Impi",
        "name": "Impi",
        "class": "Spearman",
        "combatType": "Melee",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "unitClassUpgrades": {
            "Pikeman": 1
        },
        "prereqTech": "Hunting",
        "prereqBonuses": [
            "Copper",
            "Iron"
        ],
        "cost": 35,
        "moves": 2,
        "combat": 4,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "unitCombatMods": {
            "Mounted": 100
        },
        "conscription": 2,
        "cultureGarrison": 4,
        "asset": 2,
        "powerRating": 4,
        "freePromotions": {
            "Mobility": 1
        }
    },
    {
        "key": "Holkan",
        "name": "Holkan",
        "class": "Spearman",
        "combatType": "Melee",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "firstStrikeImmune": true,
        "unitClassUpgrades": {
            "Pikeman": 1
        },
        "prereqTech": "Hunting",
        "techTypes": [
            "BronzeWorking"
        ],
        "cost": 35,
        "moves": 1,
        "combat": 4,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "unitCombatMods": {
            "Mounted": 100
        },
        "conscription": 2,
        "cultureGarrison": 4,
        "asset": 2,
        "powerRating": 4
    },
    {
        "key": "Pikeman",
        "name": "Pikeman",
        "class": "Pikeman",
        "combatType": "Melee",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "unitClassUpgrades": {
            "Rifleman": 1,
            "Grenadier": 1
        },
        "prereqTech": "Engineering",
        "bonusType": "Iron",
        "cost": 60,
        "moves": 1,
        "combat": 6,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "unitCombatMods": {
            "Mounted": 100
        },
        "conscription": 3,
        "cultureGarrison": 6,
        "asset": 2,
        "powerRating": 6
    },
    {
        "key": "Landsknecht",
        "name": "Landsknecht",
        "class": "Pikeman",
        "combatType": "Melee",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "unitClassUpgrades": {
            "Rifleman": 1,
            "Grenadier": 1
        },
        "prereqTech": "Engineering",
        "bonusType": "Iron",
        "cost": 60,
        "moves": 1,
        "combat": 6,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "unitCombatMods": {
            "Mounted": 100,
            "Melee": 100
        },
        "conscription": 3,
        "cultureGarrison": 6,
        "asset": 2,
        "powerRating": 6
    },
    {
        "key": "Musketman",
        "name": "Musketman",
        "class": "Musketman",
        "combatType": "Gun",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "ignoreBuildingDefense": true,
        "unitClassUpgrades": {
            "Rifleman": 1
        },
        "prereqTech": "Gunpowder",
        "cost": 80,
        "moves": 1,
        "combat": 9,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "conscription": 4,
        "cultureGarrison": 7,
        "asset": 3,
        "powerRating": 9
    },
    {
        "key": "Musketeer",
        "name": "Musketeer",
        "class": "Musketman",
        "combatType": "Gun",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "ignoreBuildingDefense": true,
        "unitClassUpgrades": {
            "Rifleman": 1
        },
        "prereqTech": "Gunpowder",
        "cost": 80,
        "moves": 2,
        "combat": 9,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "conscription": 4,
        "cultureGarrison": 7,
        "asset": 3,
        "powerRating": 9
    },
    {
        "key": "Janissary",
        "name": "Janissary",
        "class": "Musketman",
        "combatType": "Gun",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "ignoreBuildingDefense": true,
        "unitClassUpgrades": {
            "Rifleman": 1
        },
        "prereqTech": "Gunpowder",
        "cost": 80,
        "moves": 1,
        "combat": 9,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "unitCombatMods": {
            "Melee": 25,
            "Archer": 25,
            "Mounted": 25
        },
        "conscription": 4,
        "cultureGarrison": 7,
        "asset": 3,
        "powerRating": 9
    },
    {
        "key": "OromoWarrior",
        "name": "Oromo Warrior",
        "class": "Musketman",
        "combatType": "Gun",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "firstStrikeImmune": true,
        "ignoreBuildingDefense": true,
        "unitClassUpgrades": {
            "Rifleman": 1
        },
        "prereqTech": "Gunpowder",
        "cost": 80,
        "moves": 1,
        "combat": 9,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "firstStrikes": 1,
        "conscription": 4,
        "cultureGarrison": 7,
        "asset": 3,
        "powerRating": 9,
        "freePromotions": {
            "DrillI": 1,
            "DrillII": 1
        }
    },
    {
        "key": "Rifleman",
        "name": "Rifleman",
        "class": "Rifleman",
        "combatType": "Gun",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "ignoreBuildingDefense": true,
        "unitClassUpgrades": {
            "Infantry": 1
        },
        "prereqTech": "Rifling",
        "cost": 110,
        "moves": 1,
        "combat": 14,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "unitCombatMods": {
            "Mounted": 25
        },
        "conscription": 5,
        "cultureGarrison": 8,
        "asset": 3,
        "powerRating": 14
    },
    {
        "key": "Redcoat",
        "name": "Redcoat",
        "class": "Rifleman",
        "combatType": "Gun",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "ignoreBuildingDefense": true,
        "unitClassUpgrades": {
            "Infantry": 1
        },
        "prereqTech": "Rifling",
        "cost": 110,
        "moves": 1,
        "combat": 14,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "unitCombatMods": {
            "Mounted": 25,
            "Gun": 25
        },
        "conscription": 5,
        "cultureGarrison": 8,
        "asset": 3,
        "powerRating": 14
    },
    {
        "key": "Grenadier",
        "name": "Grenadier",
        "class": "Grenadier",
        "combatType": "Gun",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "ignoreBuildingDefense": true,
        "unitClassUpgrades": {
            "Infantry": 1,
            "MachineGun": 1
        },
        "prereqTech": "MilitaryScience",
        "cost": 100,
        "moves": 1,
        "combat": 12,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "unitClassAttackMods": {
            "Rifleman": 50
        },
        "conscription": 1,
        "cultureGarrison": 7,
        "asset": 3,
        "powerRating": 12
    },
    {
        "key": "AntiTank",
        "name": "Anti-Tank",
        "class": "AntiTank",
        "combatType": "Gun",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "ignoreBuildingDefense": true,
        "unitClassUpgrades": {
            "MechanizedInfantry": 1
        },
        "prereqTech": "Artillery",
        "cost": 120,
        "moves": 1,
        "combat": 14,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "interceptionProbability": 20,
        "unitCombatMods": {
            "Armor": 100
        },
        "conscription": 1,
        "cultureGarrison": 8,
        "asset": 3,
        "powerRating": 14,
        "freePromotions": {
            "Ambush": 1
        }
    },
    {
        "key": "Infantry",
        "name": "Infantry",
        "class": "Infantry",
        "combatType": "Gun",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "ignoreBuildingDefense": true,
        "unitClassUpgrades": {
            "SAMInfantry": 1,
            "MechanizedInfantry": 1
        },
        "prereqTech": "AssemblyLine",
        "techTypes": [
            "Rifling"
        ],
        "cost": 140,
        "moves": 1,
        "combat": 20,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "unitCombatMods": {
            "Gun": 25
        },
        "conscription": 6,
        "cultureGarrison": 10,
        "asset": 3,
        "powerRating": 20
    },
    {
        "key": "SAMInfantry",
        "name": "SAM Infantry",
        "class": "SAMInfantry",
        "combatType": "Gun",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "ignoreBuildingDefense": true,
        "unitClassUpgrades": {
            "MobileSAM": 1
        },
        "prereqTech": "Rocketry",
        "cost": 150,
        "moves": 1,
        "airRange": 1,
        "combat": 18,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "interceptionProbability": 40,
        "unitCombatMods": {
            "Helicopter": 75
        },
        "conscription": 5,
        "cultureGarrison": 10,
        "asset": 4,
        "powerRating": 18
    },
    {
        "key": "MobileSAM",
        "name": "Mobile SAM",
        "class": "MobileSAM",
        "combatType": "Gun",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "ignoreBuildingDefense": true,
        "prereqTech": "Laser",
        "bonusType": "Oil",
        "cost": 220,
        "moves": 2,
        "airRange": 1,
        "combat": 22,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "interceptionProbability": 50,
        "unitCombatMods": {
            "Helicopter": 50
        },
        "conscription": 1,
        "cultureGarrison": 11,
        "asset": 5,
        "powerRating": 22
    },
    {
        "key": "Marine",
        "name": "Marine",
        "class": "Marine",
        "combatType": "Gun",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "ignoreBuildingDefense": true,
        "prereqTech": "Industrialism",
        "techTypes": [
            "Rifling"
        ],
        "cost": 160,
        "moves": 1,
        "combat": 24,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "unitClassAttackMods": {
            "MachineGun": 50,
            "Artillery": 50
        },
        "conscription": 1,
        "cultureGarrison": 12,
        "asset": 4,
        "powerRating": 28,
        "freePromotions": {
            "Amphibious": 1
        }
    },
    {
        "key": "NavySEAL",
        "name": "Navy SEAL",
        "class": "Marine",
        "combatType": "Gun",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "ignoreBuildingDefense": true,
        "prereqTech": "Industrialism",
        "techTypes": [
            "Rifling"
        ],
        "cost": 160,
        "moves": 1,
        "combat": 24,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "firstStrikes": 1,
        "chanceFirstStrikes": 1,
        "unitClassAttackMods": {
            "MachineGun": 50,
            "Artillery": 50
        },
        "conscription": 1,
        "cultureGarrison": 12,
        "asset": 4,
        "powerRating": 28,
        "freePromotions": {
            "Amphibious": 1,
            "March": 1
        }
    },
    {
        "key": "Paratrooper",
        "name": "Paratrooper",
        "class": "Paratrooper",
        "combatType": "Gun",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "ignoreBuildingDefense": true,
        "prereqTech": "Fascism",
        "techTypes": [
            "Rifling",
            "Flight"
        ],
        "cost": 160,
        "moves": 1,
        "dropRange": 5,
        "combat": 24,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "evasionProbability": 25,
        "conscription": 1,
        "cultureGarrison": 12,
        "asset": 4,
        "powerRating": 30
    },
    {
        "key": "MechanizedInfantry",
        "name": "Mechanized Infantry",
        "class": "MechanizedInfantry",
        "combatType": "Gun",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "ignoreBuildingDefense": true,
        "prereqTech": "Robotics",
        "techTypes": [
            "Rifling"
        ],
        "cost": 200,
        "moves": 2,
        "combat": 32,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "interceptionProbability": 20,
        "conscription": 7,
        "cultureGarrison": 16,
        "asset": 5,
        "powerRating": 32,
        "freePromotions": {
            "March": 1
        }
    },
    {
        "key": "Archer",
        "name": "Archer",
        "class": "Archer",
        "combatType": "Archer",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "unitClassUpgrades": {
            "Longbowman": 1,
            "Crossbowman": 1
        },
        "prereqTech": "Archery",
        "cost": 25,
        "moves": 1,
        "combat": 3,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "firstStrikes": 1,
        "cityDefense": 50,
        "hillsDefense": 25,
        "cultureGarrison": 4,
        "asset": 1,
        "powerRating": 3
    },
    {
        "key": "Skirmisher",
        "name": "Skirmisher",
        "class": "Archer",
        "combatType": "Archer",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "unitClassUpgrades": {
            "Longbowman": 1,
            "Crossbowman": 1
        },
        "prereqTech": "Archery",
        "cost": 25,
        "moves": 1,
        "combat": 4,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "firstStrikes": 1,
        "chanceFirstStrikes": 1,
        "cityDefense": 50,
        "hillsDefense": 25,
        "cultureGarrison": 4,
        "asset": 1,
        "powerRating": 4
    },
    {
        "key": "Bowman",
        "name": "Bowman",
        "class": "Archer",
        "combatType": "Archer",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "unitClassUpgrades": {
            "Longbowman": 1,
            "Crossbowman": 1
        },
        "prereqTech": "Archery",
        "cost": 25,
        "moves": 1,
        "combat": 3,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "firstStrikes": 1,
        "cityDefense": 50,
        "hillsDefense": 25,
        "unitCombatMods": {
            "Melee": 50
        },
        "cultureGarrison": 4,
        "asset": 1,
        "powerRating": 4
    },
    {
        "key": "Longbowman",
        "name": "Longbowman",
        "class": "Longbowman",
        "combatType": "Archer",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "unitClassUpgrades": {
            "Rifleman": 1
        },
        "prereqTech": "Feudalism",
        "techTypes": [
            "Archery"
        ],
        "cost": 50,
        "moves": 1,
        "combat": 6,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "firstStrikes": 1,
        "cityDefense": 25,
        "hillsDefense": 25,
        "cultureGarrison": 6,
        "asset": 2,
        "powerRating": 6
    },
    {
        "key": "Crossbowman",
        "name": "Crossbowman",
        "class": "Crossbowman",
        "combatType": "Archer",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "unitClassUpgrades": {
            "Rifleman": 1,
            "Grenadier": 1
        },
        "prereqTech": "Machinery",
        "techTypes": [
            "Archery"
        ],
        "bonusType": "Iron",
        "cost": 60,
        "moves": 1,
        "combat": 6,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "firstStrikes": 1,
        "unitCombatMods": {
            "Melee": 50
        },
        "cultureGarrison": 6,
        "asset": 2,
        "powerRating": 7
    },
    {
        "key": "ChoKoNu",
        "name": "Cho-Ko-Nu",
        "class": "Crossbowman",
        "combatType": "Archer",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "unitClassUpgrades": {
            "Rifleman": 1,
            "Grenadier": 1
        },
        "prereqTech": "Machinery",
        "techTypes": [
            "Archery"
        ],
        "bonusType": "Iron",
        "cost": 60,
        "moves": 1,
        "combat": 6,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "firstStrikes": 2,
        "collateralDamage": 50,
        "collateralDamageLimit": 60,
        "collateralDamageMaxUnits": 5,
        "unitCombatMods": {
            "Melee": 50
        },
        "cultureGarrison": 6,
        "asset": 2,
        "powerRating": 7
    },
    {
        "key": "Chariot",
        "name": "Chariot",
        "class": "Chariot",
        "combatType": "Mounted",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "noDefensiveBonus": true,
        "unitClassUpgrades": {
            "Knight": 1
        },
        "prereqTech": "TheWheel",
        "bonusType": "Horse",
        "cost": 30,
        "moves": 2,
        "combat": 4,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "withdrawalProb": 10,
        "unitClassAttackMods": {
            "Axeman": 100
        },
        "cultureGarrison": 4,
        "asset": 2,
        "powerRating": 4
    },
    {
        "key": "WarChariot",
        "name": "War Chariot",
        "class": "Chariot",
        "combatType": "Mounted",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "firstStrikeImmune": true,
        "noDefensiveBonus": true,
        "unitClassUpgrades": {
            "Knight": 1
        },
        "prereqTech": "TheWheel",
        "bonusType": "Horse",
        "cost": 30,
        "moves": 2,
        "combat": 5,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "withdrawalProb": 10,
        "unitClassAttackMods": {
            "Axeman": 100
        },
        "cultureGarrison": 4,
        "asset": 2,
        "powerRating": 4
    },
    {
        "key": "Immortal",
        "name": "Immortal",
        "class": "Chariot",
        "combatType": "Mounted",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "unitClassUpgrades": {
            "Knight": 1
        },
        "prereqTech": "TheWheel",
        "bonusType": "Horse",
        "cost": 30,
        "moves": 2,
        "combat": 4,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "withdrawalProb": 10,
        "unitClassAttackMods": {
            "Axeman": 100
        },
        "unitCombatMods": {
            "Archer": 50
        },
        "cultureGarrison": 4,
        "asset": 2,
        "powerRating": 4
    },
    {
        "key": "HorseArcher",
        "name": "Horse Archer",
        "class": "HorseArcher",
        "combatType": "Mounted",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "firstStrikeImmune": true,
        "noDefensiveBonus": true,
        "unitClassUpgrades": {
            "Knight": 1
        },
        "flankingStrikes": {
            "Catapult": 100,
            "Trebuchet": 100
        },
        "prereqTech": "HorsebackRiding",
        "techTypes": [
            "Archery"
        ],
        "bonusType": "Horse",
        "cost": 50,
        "moves": 2,
        "combat": 6,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "withdrawalProb": 20,
        "collateralDamageLimit": 100,
        "collateralDamageMaxUnits": 6,
        "unitClassAttackMods": {
            "Catapult": 50
        },
        "cultureGarrison": 5,
        "asset": 2,
        "powerRating": 6
    },
    {
        "key": "NumidianCavalry",
        "name": "Numidian Cavalry",
        "class": "HorseArcher",
        "combatType": "Mounted",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "firstStrikeImmune": true,
        "noDefensiveBonus": true,
        "unitClassUpgrades": {
            "Knight": 1
        },
        "flankingStrikes": {
            "Catapult": 100,
            "Trebuchet": 100
        },
        "prereqTech": "HorsebackRiding",
        "techTypes": [
            "Archery"
        ],
        "bonusType": "Horse",
        "cost": 50,
        "moves": 2,
        "combat": 5,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "withdrawalProb": 20,
        "collateralDamageLimit": 100,
        "collateralDamageMaxUnits": 6,
        "unitClassAttackMods": {
            "Catapult": 50
        },
        "unitCombatMods": {
            "Melee": 50
        },
        "cultureGarrison": 5,
        "asset": 2,
        "powerRating": 6,
        "freePromotions": {
            "FlankingI": 1
        }
    },
    {
        "key": "Keshik",
        "name": "Keshik",
        "class": "HorseArcher",
        "combatType": "Mounted",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "noDefensiveBonus": true,
        "ignoreTerrainCost": true,
        "unitClassUpgrades": {
            "Knight": 1
        },
        "flankingStrikes": {
            "Catapult": 100,
            "Trebuchet": 100
        },
        "prereqTech": "HorsebackRiding",
        "techTypes": [
            "Archery"
        ],
        "bonusType": "Horse",
        "cost": 50,
        "moves": 2,
        "combat": 6,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "firstStrikes": 1,
        "withdrawalProb": 20,
        "collateralDamageLimit": 100,
        "collateralDamageMaxUnits": 6,
        "unitClassAttackMods": {
            "Catapult": 50
        },
        "cultureGarrison": 5,
        "asset": 2,
        "powerRating": 6
    },
    {
        "key": "Knight",
        "name": "Knight",
        "class": "Knight",
        "combatType": "Mounted",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "firstStrikeImmune": true,
        "noDefensiveBonus": true,
        "unitClassUpgrades": {
            "Cuirassier": 1
        },
        "flankingStrikes": {
            "Catapult": 100,
            "Trebuchet": 100
        },
        "prereqTech": "Guilds",
        "techTypes": [
            "HorsebackRiding"
        ],
        "bonusType": "Horse",
        "prereqBonuses": [
            "Iron"
        ],
        "cost": 90,
        "moves": 2,
        "combat": 10,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "collateralDamageLimit": 100,
        "collateralDamageMaxUnits": 6,
        "cultureGarrison": 6,
        "asset": 3,
        "powerRating": 10
    },
    {
        "key": "CamelArcher",
        "name": "Camel Archer",
        "class": "Knight",
        "combatType": "Mounted",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "firstStrikeImmune": true,
        "noDefensiveBonus": true,
        "unitClassUpgrades": {
            "Cuirassier": 1
        },
        "flankingStrikes": {
            "Catapult": 100,
            "Trebuchet": 100
        },
        "prereqTech": "Guilds",
        "techTypes": [
            "HorsebackRiding",
            "Archery"
        ],
        "cost": 90,
        "moves": 2,
        "combat": 10,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "withdrawalProb": 15,
        "collateralDamageLimit": 100,
        "collateralDamageMaxUnits": 6,
        "cultureGarrison": 6,
        "asset": 3,
        "powerRating": 10
    },
    {
        "key": "Cataphract",
        "name": "Cataphract",
        "class": "Knight",
        "combatType": "Mounted",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "noDefensiveBonus": true,
        "unitClassUpgrades": {
            "Cuirassier": 1
        },
        "flankingStrikes": {
            "Catapult": 100,
            "Trebuchet": 100
        },
        "prereqTech": "Guilds",
        "techTypes": [
            "HorsebackRiding"
        ],
        "bonusType": "Horse",
        "prereqBonuses": [
            "Iron"
        ],
        "cost": 90,
        "moves": 2,
        "combat": 12,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "collateralDamageLimit": 100,
        "collateralDamageMaxUnits": 6,
        "cultureGarrison": 6,
        "asset": 3,
        "powerRating": 12
    },
    {
        "key": "Conquistador",
        "name": "Conquistador",
        "class": "Cuirassier",
        "combatType": "Mounted",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "firstStrikeImmune": true,
        "ignoreBuildingDefense": true,
        "unitClassUpgrades": {
            "Cavalry": 1,
            "Gunship": 1
        },
        "flankingStrikes": {
            "Catapult": 100,
            "Trebuchet": 100,
            "Cannon": 100
        },
        "prereqTech": "MilitaryTradition",
        "techTypes": [
            "Gunpowder",
            "HorsebackRiding"
        ],
        "bonusType": "Horse",
        "prereqBonuses": [
            "Iron"
        ],
        "cost": 100,
        "moves": 2,
        "combat": 12,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "withdrawalProb": 15,
        "collateralDamageLimit": 100,
        "collateralDamageMaxUnits": 6,
        "unitCombatMods": {
            "Melee": 50
        },
        "cultureGarrison": 7,
        "asset": 3,
        "powerRating": 12
    },
    {
        "key": "Cuirassier",
        "name": "Cuirassier",
        "class": "Cuirassier",
        "combatType": "Mounted",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "firstStrikeImmune": true,
        "noDefensiveBonus": true,
        "ignoreBuildingDefense": true,
        "unitClassUpgrades": {
            "Cavalry": 1
        },
        "flankingStrikes": {
            "Catapult": 100,
            "Trebuchet": 100,
            "Cannon": 100
        },
        "prereqTech": "MilitaryTradition",
        "techTypes": [
            "Gunpowder",
            "HorsebackRiding"
        ],
        "bonusType": "Horse",
        "prereqBonuses": [
            "Iron"
        ],
        "cost": 100,
        "moves": 2,
        "combat": 12,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "withdrawalProb": 15,
        "collateralDamageLimit": 100,
        "collateralDamageMaxUnits": 6,
        "cultureGarrison": 7,
        "asset": 3,
        "powerRating": 12
    },
    {
        "key": "Cavalry",
        "name": "Cavalry",
        "class": "Cavalry",
        "combatType": "Mounted",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "noDefensiveBonus": true,
        "ignoreBuildingDefense": true,
        "unitClassUpgrades": {
            "Gunship": 1
        },
        "flankingStrikes": {
            "Catapult": 100,
            "Trebuchet": 100,
            "Cannon": 100
        },
        "prereqTech": "MilitaryTradition",
        "techTypes": [
            "Rifling",
            "HorsebackRiding"
        ],
        "bonusType": "Horse",
        "cost": 120,
        "moves": 2,
        "combat": 15,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "withdrawalProb": 30,
        "collateralDamageLimit": 100,
        "collateralDamageMaxUnits": 7,
        "unitClassAttackMods": {
            "Cannon": 50
        },
        "cultureGarrison": 8,
        "asset": 3,
        "powerRating": 15
    },
    {
        "key": "Cossack",
        "name": "Cossack",
        "class": "Cavalry",
        "combatType": "Mounted",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "noDefensiveBonus": true,
        "ignoreBuildingDefense": true,
        "unitClassUpgrades": {
            "Gunship": 1
        },
        "flankingStrikes": {
            "Catapult": 100,
            "Trebuchet": 100,
            "Cannon": 100
        },
        "prereqTech": "MilitaryTradition",
        "techTypes": [
            "Rifling",
            "HorsebackRiding"
        ],
        "bonusType": "Horse",
        "cost": 120,
        "moves": 2,
        "combat": 15,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "withdrawalProb": 30,
        "collateralDamageLimit": 100,
        "collateralDamageMaxUnits": 7,
        "unitClassAttackMods": {
            "Cannon": 50
        },
        "unitCombatMods": {
            "Mounted": 50
        },
        "cultureGarrison": 8,
        "asset": 3,
        "powerRating": 15
    },
    {
        "key": "WarElephant",
        "name": "War Elephant",
        "class": "WarElephant",
        "combatType": "Mounted",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "noDefensiveBonus": true,
        "unitClassUpgrades": {
            "Cuirassier": 1
        },
        "prereqTech": "Construction",
        "techTypes": [
            "HorsebackRiding"
        ],
        "bonusType": "Ivory",
        "cost": 60,
        "moves": 1,
        "combat": 8,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "unitCombatMods": {
            "Mounted": 50
        },
        "cultureGarrison": 5,
        "asset": 2,
        "powerRating": 8
    },
    {
        "key": "BallistaElephant",
        "name": "Ballista Elephant",
        "class": "WarElephant",
        "combatType": "Mounted",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "noDefensiveBonus": true,
        "unitClassUpgrades": {
            "Cuirassier": 1
        },
        "unitCombatTargets": {
            "Mounted": 1
        },
        "prereqTech": "Construction",
        "techTypes": [
            "HorsebackRiding"
        ],
        "bonusType": "Ivory",
        "cost": 60,
        "moves": 1,
        "combat": 8,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "unitCombatMods": {
            "Mounted": 50
        },
        "cultureGarrison": 5,
        "asset": 2,
        "powerRating": 8
    },
    {
        "key": "Tank",
        "name": "Tank",
        "class": "Tank",
        "combatType": "Armor",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "noDefensiveBonus": true,
        "ignoreBuildingDefense": true,
        "unitClassUpgrades": {
            "ModernArmor": 1
        },
        "prereqTech": "Industrialism",
        "techTypes": [
            "Rifling"
        ],
        "bonusType": "Oil",
        "cost": 180,
        "moves": 2,
        "combat": 28,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "collateralDamageLimit": 60,
        "collateralDamageMaxUnits": 5,
        "cultureGarrison": 12,
        "asset": 5,
        "powerRating": 30,
        "freePromotions": {
            "Blitz": 1
        }
    },
    {
        "key": "Panzer",
        "name": "Panzer",
        "class": "Tank",
        "combatType": "Armor",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "noDefensiveBonus": true,
        "ignoreBuildingDefense": true,
        "unitClassUpgrades": {
            "ModernArmor": 1
        },
        "prereqTech": "Industrialism",
        "techTypes": [
            "Rifling"
        ],
        "bonusType": "Oil",
        "cost": 180,
        "moves": 2,
        "combat": 28,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "collateralDamageLimit": 60,
        "collateralDamageMaxUnits": 5,
        "unitCombatMods": {
            "Armor": 50
        },
        "cultureGarrison": 12,
        "asset": 5,
        "powerRating": 30,
        "freePromotions": {
            "Blitz": 1
        }
    },
    {
        "key": "ModernArmor",
        "name": "Modern Armor",
        "class": "ModernArmor",
        "combatType": "Armor",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "noDefensiveBonus": true,
        "ignoreBuildingDefense": true,
        "prereqTech": "Composites",
        "techTypes": [
            "Computers"
        ],
        "bonusType": "Oil",
        "prereqBonuses": [
            "Aluminum"
        ],
        "cost": 240,
        "moves": 2,
        "combat": 40,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "firstStrikes": 1,
        "collateralDamageLimit": 60,
        "collateralDamageMaxUnits": 6,
        "cultureGarrison": 16,
        "asset": 6,
        "powerRating": 40,
        "freePromotions": {
            "Blitz": 1
        }
    },
    {
        "key": "Gunship",
        "name": "Gunship",
        "class": "Gunship",
        "combatType": "Helicopter",
        "domain": "Land",
        "noCapture": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "noDefensiveBonus": true,
        "ignoreBuildingDefense": true,
        "ignoreTerrainCost": true,
        "flankingStrikes": {
            "Cannon": 100,
            "Artillery": 100,
            "MobileArtillery": 100
        },
        "prereqTech": "AdvancedFlight",
        "bonusType": "Oil",
        "cost": 160,
        "moves": 4,
        "combat": 24,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "withdrawalProb": 25,
        "collateralDamageLimit": 100,
        "collateralDamageMaxUnits": 8,
        "unitCombatMods": {
            "Armor": 100
        },
        "cultureGarrison": 10,
        "asset": 4,
        "powerRating": 26
    },
    {
        "key": "Catapult",
        "name": "Catapult",
        "class": "Catapult",
        "combatType": "Siege",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "noDefensiveBonus": true,
        "unitClassUpgrades": {
            "Cannon": 1
        },
        "prereqTech": "Construction",
        "cost": 50,
        "moves": 1,
        "combat": 5,
        "combatLimit": 75,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "collateralDamage": 100,
        "collateralDamageLimit": 50,
        "collateralDamageMaxUnits": 6,
        "unitCombatCollateralImmunes": {
            "Siege": 1
        },
        "bombardRate": 8,
        "cultureGarrison": 4,
        "asset": 2,
        "powerRating": 5
    },
    {
        "key": "Hwacha",
        "name": "Hwacha",
        "class": "Catapult",
        "combatType": "Siege",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "noDefensiveBonus": true,
        "unitClassUpgrades": {
            "Cannon": 1
        },
        "prereqTech": "Construction",
        "cost": 50,
        "moves": 1,
        "combat": 5,
        "combatLimit": 75,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "collateralDamage": 100,
        "collateralDamageLimit": 50,
        "collateralDamageMaxUnits": 6,
        "unitCombatMods": {
            "Melee": 50
        },
        "unitCombatCollateralImmunes": {
            "Siege": 1
        },
        "bombardRate": 8,
        "cultureGarrison": 4,
        "asset": 2,
        "powerRating": 5
    },
    {
        "key": "Trebuchet",
        "name": "Trebuchet",
        "class": "Trebuchet",
        "combatType": "Siege",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "noDefensiveBonus": true,
        "unitClassUpgrades": {
            "Cannon": 1
        },
        "prereqTech": "Engineering",
        "cost": 80,
        "moves": 1,
        "combat": 4,
        "combatLimit": 75,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "collateralDamage": 100,
        "collateralDamageLimit": 50,
        "collateralDamageMaxUnits": 6,
        "cityAttack": 100,
        "unitCombatCollateralImmunes": {
            "Siege": 1
        },
        "bombardRate": 16,
        "cultureGarrison": 4,
        "asset": 3,
        "powerRating": 8
    },
    {
        "key": "Cannon",
        "name": "Cannon",
        "class": "Cannon",
        "combatType": "Siege",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "noDefensiveBonus": true,
        "ignoreBuildingDefense": true,
        "unitClassUpgrades": {
            "Artillery": 1
        },
        "prereqTech": "Steel",
        "bonusType": "Iron",
        "cost": 100,
        "moves": 1,
        "combat": 12,
        "combatLimit": 80,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "collateralDamage": 100,
        "collateralDamageLimit": 60,
        "collateralDamageMaxUnits": 7,
        "unitCombatCollateralImmunes": {
            "Siege": 1
        },
        "bombardRate": 12,
        "cultureGarrison": 7,
        "asset": 3,
        "powerRating": 12
    },
    {
        "key": "MachineGun",
        "name": "Machine Gun",
        "class": "MachineGun",
        "combatType": "Siege",
        "domain": "Land",
        "onlyDefensive": true,
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "ignoreBuildingDefense": true,
        "unitClassUpgrades": {
            "MechanizedInfantry": 1
        },
        "prereqTech": "Railroad",
        "cost": 125,
        "moves": 1,
        "combat": 18,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "firstStrikes": 1,
        "interceptionProbability": 20,
        "unitCombatMods": {
            "Gun": 50
        },
        "unitCombatCollateralImmunes": {
            "Siege": 1
        },
        "cultureGarrison": 9,
        "asset": 3,
        "powerRating": 14
    },
    {
        "key": "Artillery",
        "name": "Artillery",
        "class": "Artillery",
        "combatType": "Siege",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "noDefensiveBonus": true,
        "ignoreBuildingDefense": true,
        "unitClassUpgrades": {
            "MobileArtillery": 1
        },
        "prereqTech": "Artillery",
        "cost": 150,
        "moves": 1,
        "combat": 18,
        "combatLimit": 85,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "collateralDamage": 100,
        "collateralDamageLimit": 70,
        "collateralDamageMaxUnits": 8,
        "unitCombatMods": {
            "Siege": 50
        },
        "unitCombatCollateralImmunes": {
            "Siege": 1
        },
        "bombardRate": 16,
        "cultureGarrison": 10,
        "asset": 4,
        "powerRating": 18
    },
    {
        "key": "MobileArtillery",
        "name": "Mobile Artillery",
        "class": "MobileArtillery",
        "combatType": "Siege",
        "domain": "Land",
        "militaryHappiness": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "noDefensiveBonus": true,
        "ignoreBuildingDefense": true,
        "prereqTech": "Laser",
        "techTypes": [
            "Artillery"
        ],
        "bonusType": "Oil",
        "cost": 200,
        "moves": 2,
        "combat": 26,
        "combatLimit": 85,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "collateralDamage": 100,
        "collateralDamageLimit": 70,
        "collateralDamageMaxUnits": 8,
        "unitCombatMods": {
            "Siege": 50
        },
        "unitCombatCollateralImmunes": {
            "Siege": 1
        },
        "bombardRate": 16,
        "cultureGarrison": 12,
        "asset": 5,
        "powerRating": 26
    },
    {
        "key": "WorkBoat",
        "name": "Work Boat",
        "class": "WorkBoat",
        "domain": "Sea",
        "militarySupport": true,
        "militaryProduction": true,
        "needsBonusNearby": true,
        "builds": {
            "FishingBoats": 1,
            "WhalingBoats": 1,
            "OffshorePlatform": 1
        },
        "prereqTech": "Fishing",
        "cost": 30,
        "moves": 2,
        "workRate": 100,
        "terrainImpassables": {
            "Ocean": 1
        },
        "terrainPassableTechs": {
            "Ocean": "Astronomy"
        },
        "xpValueDefense": 2,
        "asset": 2
    },
    {
        "key": "Galley",
        "name": "Galley",
        "class": "Galley",
        "combatType": "Naval",
        "domain": "Sea",
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "unitClassUpgrades": {
            "Galleon": 1
        },
        "prereqTech": "Sailing",
        "cost": 50,
        "minAreaSize": 20,
        "moves": 2,
        "terrainImpassables": {
            "Ocean": 1
        },
        "combat": 2,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "domainCargo": "Land",
        "cargo": 2,
        "asset": 2,
        "powerRating": 2
    },
    {
        "key": "Trireme",
        "name": "Trireme",
        "class": "Trireme",
        "combatType": "Naval",
        "domain": "Sea",
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "unitClassUpgrades": {
            "Caravel": 1,
            "Frigate": 1
        },
        "prereqTech": "MetalCasting",
        "techTypes": [
            "Sailing"
        ],
        "cost": 50,
        "minAreaSize": 20,
        "moves": 2,
        "terrainImpassables": {
            "Ocean": 1
        },
        "combat": 2,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "unitClassAttackMods": {
            "Galley": 50
        },
        "unitClassDefenseMods": {
            "Galley": 50
        },
        "domainCargo": "Land",
        "asset": 2,
        "powerRating": 3
    },
    {
        "key": "Caravel",
        "name": "Caravel",
        "class": "Caravel",
        "combatType": "Naval",
        "domain": "Sea",
        "rivalTerritory": true,
        "militarySupport": true,
        "militaryProduction": true,
        "unitClassUpgrades": {
            "Frigate": 1,
            "AttackSubmarine": 1,
            "Destroyer": 1
        },
        "prereqTech": "Optics",
        "cost": 60,
        "minAreaSize": 20,
        "moves": 3,
        "combat": 3,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "specialCargo": "People",
        "domainCargo": "Land",
        "cargo": 1,
        "asset": 2,
        "powerRating": 3
    },
    {
        "key": "Carrack",
        "name": "Carrack",
        "class": "Caravel",
        "combatType": "Naval",
        "domain": "Sea",
        "rivalTerritory": true,
        "militarySupport": true,
        "militaryProduction": true,
        "unitClassUpgrades": {
            "Frigate": 1,
            "AttackSubmarine": 1,
            "Destroyer": 1
        },
        "prereqTech": "Optics",
        "cost": 60,
        "minAreaSize": 20,
        "moves": 3,
        "combat": 3,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "domainCargo": "Land",
        "cargo": 2,
        "asset": 2,
        "powerRating": 3
    },
    {
        "key": "Galleon",
        "name": "Galleon",
        "class": "Galleon",
        "combatType": "Naval",
        "domain": "Sea",
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "ignoreBuildingDefense": true,
        "unitClassUpgrades": {
            "Transport": 1
        },
        "prereqTech": "Astronomy",
        "cost": 80,
        "minAreaSize": 20,
        "moves": 4,
        "combat": 4,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "domainCargo": "Land",
        "cargo": 3,
        "asset": 3,
        "powerRating": 4
    },
    {
        "key": "EastIndiaman",
        "name": "East Indiaman",
        "class": "Galleon",
        "combatType": "Naval",
        "domain": "Sea",
        "rivalTerritory": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "ignoreBuildingDefense": true,
        "unitClassUpgrades": {
            "Transport": 1
        },
        "prereqTech": "Astronomy",
        "cost": 80,
        "minAreaSize": 20,
        "moves": 4,
        "combat": 6,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "domainCargo": "Land",
        "cargo": 4,
        "asset": 3,
        "powerRating": 6
    },
    {
        "key": "Privateer",
        "name": "Privateer",
        "class": "Privateer",
        "combatType": "Naval",
        "domain": "Sea",
        "militaryProduction": true,
        "pillage": true,
        "hiddenNationality": true,
        "alwaysHostile": true,
        "unitClassUpgrades": {
            "Destroyer": 1
        },
        "prereqTech": "Chemistry",
        "techTypes": [
            "Astronomy"
        ],
        "prereqBonuses": [
            "Copper",
            "Iron"
        ],
        "cost": 80,
        "minAreaSize": 20,
        "moves": 4,
        "combat": 6,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "domainCargo": "Land",
        "asset": 3,
        "powerRating": 6,
        "freePromotions": {
            "Sentry": 1
        }
    },
    {
        "key": "Frigate",
        "name": "Frigate",
        "class": "Frigate",
        "combatType": "Naval",
        "domain": "Sea",
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "ignoreBuildingDefense": true,
        "unitClassUpgrades": {
            "Destroyer": 1
        },
        "prereqTech": "Chemistry",
        "techTypes": [
            "Astronomy"
        ],
        "bonusType": "Iron",
        "cost": 90,
        "minAreaSize": 20,
        "moves": 4,
        "combat": 8,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "bombardRate": 8,
        "domainCargo": "Land",
        "asset": 3,
        "powerRating": 8
    },
    {
        "key": "ShipOfTheLine",
        "name": "Ship of the Line",
        "class": "ShipOfTheLine",
        "combatType": "Naval",
        "domain": "Sea",
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "ignoreBuildingDefense": true,
        "unitClassUpgrades": {
            "Destroyer": 1
        },
        "prereqTech": "MilitaryScience",
        "techTypes": [
            "Astronomy"
        ],
        "bonusType": "Iron",
        "cost": 120,
        "minAreaSize": 20,
        "moves": 3,
        "combat": 8,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "unitClassAttackMods": {
            "Frigate": 50
        },
        "unitClassDefenseMods": {
            "Frigate": 50
        },
        "bombardRate": 12,
        "domainCargo": "Land",
        "asset": 3,
        "powerRating": 10
    },
    {
        "key": "Ironclad",
        "name": "Ironclad",
        "class": "Ironclad",
        "combatType": "Naval",
        "domain": "Sea",
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "ignoreBuildingDefense": true,
        "unitClassUpgrades": {
            "Destroyer": 1
        },
        "prereqTech": "Steel",
        "techTypes": [
            "SteamPower"
        ],
        "bonusType": "Iron",
        "prereqBonuses": [
            "Coal"
        ],
        "cost": 100,
        "minAreaSize": 20,
        "moves": 2,
        "terrainImpassables": {
            "Ocean": 1
        },
        "combat": 12,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "bombardRate": 12,
        "asset": 3,
        "powerRating": 12
    },
    {
        "key": "Transport",
        "name": "Transport",
        "class": "Transport",
        "combatType": "Naval",
        "domain": "Sea",
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "ignoreBuildingDefense": true,
        "prereqTech": "Combustion",
        "prereqBonuses": [
            "Oil",
            "Uranium"
        ],
        "cost": 125,
        "minAreaSize": 20,
        "moves": 5,
        "combat": 16,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "domainCargo": "Land",
        "cargo": 4,
        "asset": 3,
        "powerRating": 16
    },
    {
        "key": "Destroyer",
        "name": "Destroyer",
        "class": "Destroyer",
        "combatType": "Naval",
        "domain": "Sea",
        "seesInvisibleAs": "Submarine",
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "ignoreBuildingDefense": true,
        "prereqTech": "Combustion",
        "prereqBonuses": [
            "Oil",
            "Uranium"
        ],
        "cost": 200,
        "minAreaSize": 20,
        "moves": 8,
        "combat": 30,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "interceptionProbability": 30,
        "bombardRate": 16,
        "asset": 5,
        "powerRating": 30
    },
    {
        "key": "Battleship",
        "name": "Battleship",
        "class": "Battleship",
        "combatType": "Naval",
        "domain": "Sea",
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "ignoreBuildingDefense": true,
        "unitClassUpgrades": {
            "MissileCruiser": 1
        },
        "prereqTech": "Industrialism",
        "prereqBonuses": [
            "Oil",
            "Uranium"
        ],
        "cost": 225,
        "minAreaSize": 20,
        "moves": 6,
        "combat": 40,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "collateralDamage": 50,
        "collateralDamageLimit": 60,
        "collateralDamageMaxUnits": 5,
        "bombardRate": 20,
        "asset": 5,
        "powerRating": 40
    },
    {
        "key": "MissileCruiser",
        "name": "Missile Cruiser",
        "class": "MissileCruiser",
        "combatType": "Naval",
        "domain": "Sea",
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "ignoreBuildingDefense": true,
        "prereqTech": "Robotics",
        "prereqBonuses": [
            "Oil",
            "Uranium"
        ],
        "cost": 260,
        "minAreaSize": 20,
        "moves": 7,
        "combat": 40,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "collateralDamage": 50,
        "collateralDamageLimit": 60,
        "collateralDamageMaxUnits": 5,
        "bombardRate": 20,
        "specialCargo": "Missile",
        "domainCargo": "Air",
        "cargo": 4,
        "asset": 6,
        "powerRating": 14
    },
    {
        "key": "StealthDestroyer",
        "name": "Stealth Destroyer",
        "class": "StealthDestroyer",
        "combatType": "Naval",
        "domain": "Sea",
        "invisibleAs": "Stealth",
        "seesInvisibleAs": "Stealth",
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "ignoreBuildingDefense": true,
        "prereqTech": "Stealth",
        "techTypes": [
            "Robotics"
        ],
        "prereqBonuses": [
            "Oil",
            "Uranium"
        ],
        "cost": 220,
        "minAreaSize": 20,
        "moves": 8,
        "combat": 30,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "firstStrikes": 2,
        "asset": 5,
        "powerRating": 30
    },
    {
        "key": "Submarine",
        "name": "Submarine",
        "class": "Submarine",
        "combatType": "Naval",
        "domain": "Sea",
        "invisibleAs": "Submarine",
        "seesInvisibleAs": "Submarine",
        "rivalTerritory": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "ignoreBuildingDefense": true,
        "canMoveImpassable": true,
        "prereqTech": "Radio",
        "prereqBonuses": [
            "Oil",
            "Uranium"
        ],
        "cost": 150,
        "minAreaSize": 20,
        "moves": 6,
        "combat": 24,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "withdrawalProb": 50,
        "specialCargo": "Missile",
        "domainCargo": "Air",
        "cargo": 3,
        "asset": 4,
        "powerRating": 28
    },
    {
        "key": "AttackSubmarine",
        "name": "Attack Submarine",
        "class": "AttackSubmarine",
        "combatType": "Naval",
        "domain": "Sea",
        "invisibleAs": "Submarine",
        "seesInvisibleAs": "Submarine",
        "rivalTerritory": true,
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "ignoreBuildingDefense": true,
        "canMoveImpassable": true,
        "prereqTech": "Rocketry",
        "techTypes": [
            "Radio",
            "Combustion"
        ],
        "bonusType": "Uranium",
        "cost": 200,
        "minAreaSize": 20,
        "moves": 7,
        "combat": 30,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "withdrawalProb": 50,
        "unitClassAttackMods": {
            "Submarine": 50
        },
        "unitClassDefenseMods": {
            "Submarine": 50
        },
        "specialCargo": "People",
        "domainCargo": "Land",
        "cargo": 1,
        "asset": 5,
        "powerRating": 30
    },
    {
        "key": "Carrier",
        "name": "Carrier",
        "class": "Carrier",
        "combatType": "Naval",
        "domain": "Sea",
        "militarySupport": true,
        "militaryProduction": true,
        "pillage": true,
        "ignoreBuildingDefense": true,
        "prereqTech": "Flight",
        "prereqBonuses": [
            "Oil",
            "Uranium"
        ],
        "cost": 175,
        "minAreaSize": 20,
        "moves": 5,
        "combat": 16,
        "combatLimit": 100,
        "xpValueAttack": 4,
        "xpValueDefense": 2,
        "specialCargo": "Fighter",
        "domainCargo": "Air",
        "cargo": 3,
        "asset": 5,
        "powerRating": 16
    },
    {
        "key": "Airship",
        "name": "Airship",
        "class": "Airship",
        "combatType": "Air",
        "domain": "Air",
        "seesInvisibleAs": "Submarine",
        "militarySupport": true,
        "militaryProduction": true,
        "ignoreBuildingDefense": true,
        "unitClassUpgrades": {
            "Fighter": 1
        },
        "prereqTech": "Physics",
        "cost": 80,
        "moves": 1,
        "airRange": 8,
        "airUnitCap": 1,
        "airCombat": 4,
        "airCombatLimit": 20,
        "xpValueAttack": 4,
        "xpValueDefense": 4,
        "asset": 3,
        "powerRating": 4
    },
    {
        "key": "Fighter",
        "name": "Fighter",
        "class": "Fighter",
        "special": "Fighter",
        "combatType": "Air",
        "domain": "Air",
        "militarySupport": true,
        "militaryProduction": true,
        "ignoreBuildingDefense": true,
        "unitClassUpgrades": {
            "JetFighter": 1
        },
        "prereqTech": "Flight",
        "bonusType": "Oil",
        "cost": 100,
        "moves": 1,
        "airRange": 6,
        "airUnitCap": 1,
        "airCombat": 12,
        "airCombatLimit": 50,
        "xpValueAttack": 4,
        "xpValueDefense": 4,
        "interceptionProbability": 100,
        "bombRate": 8,
        "asset": 3,
        "powerRating": 12
    },
    {
        "key": "JetFighter",
        "name": "Jet Fighter",
        "class": "JetFighter",
        "special": "Fighter",
        "combatType": "Air",
        "domain": "Air",
        "militarySupport": true,
        "militaryProduction": true,
        "ignoreBuildingDefense": true,
        "prereqTech": "AdvancedFlight",
        "bonusType": "Oil",
        "prereqBonuses": [
            "Aluminum"
        ],
        "cost": 150,
        "moves": 1,
        "airRange": 10,
        "airUnitCap": 1,
        "airCombat": 24,
        "airCombatLimit": 50,
        "xpValueAttack": 4,
        "xpValueDefense": 4,
        "interceptionProbability": 100,
        "bombRate": 12,
        "asset": 4,
        "powerRating": 24
    },
    {
        "key": "Bomber",
        "name": "Bomber",
        "class": "Bomber",
        "combatType": "Air",
        "domain": "Air",
        "militarySupport": true,
        "militaryProduction": true,
        "ignoreBuildingDefense": true,
        "unitClassUpgrades": {
            "StealthBomber": 1
        },
        "prereqTech": "Radio",
        "techTypes": [
            "Flight"
        ],
        "bonusType": "Oil",
        "cost": 140,
        "moves": 1,
        "airRange": 8,
        "airUnitCap": 1,
        "airCombat": 16,
        "airCombatLimit": 50,
        "xpValueAttack": 4,
        "xpValueDefense": 4,
        "collateralDamage": 100,
        "collateralDamageLimit": 50,
        "collateralDamageMaxUnits": 5,
        "domainMods": {
            "Sea": -50
        },
        "bombRate": 16,
        "asset": 4,
        "powerRating": 16
    },
    {
        "key": "StealthBomber",
        "name": "Stealth Bomber",
        "class": "StealthBomber",
        "combatType": "Air",
        "domain": "Air",
        "militarySupport": true,
        "militaryProduction": true,
        "ignoreBuildingDefense": true,
        "prereqTech": "Stealth",
        "techTypes": [
            "Robotics"
        ],
        "bonusType": "Oil",
        "prereqBonuses": [
            "Aluminum"
        ],
        "cost": 200,
        "moves": 1,
        "airRange": 12,
        "airUnitCap": 1,
        "airCombat": 20,
        "airCombatLimit": 50,
        "xpValueAttack": 4,
        "xpValueDefense": 4,
        "evasionProbability": 50,
        "collateralDamage": 100,
        "collateralDamageLimit": 50,
        "collateralDamageMaxUnits": 6,
        "domainMods": {
            "Sea": -50
        },
        "bombRate": 20,
        "asset": 5,
        "powerRating": 20
    },
    {
        "key": "GuidedMissile",
        "name": "Guided Missile",
        "class": "GuidedMissile",
        "special": "Missile",
        "domain": "Air",
        "militarySupport": true,
        "militaryProduction": true,
        "ignoreBuildingDefense": true,
        "suicide": true,
        "prereqTech": "Rocketry",
        "techTypes": [
            "Radio"
        ],
        "cost": 60,
        "moves": 1,
        "airRange": 4,
        "airCombat": 40,
        "airCombatLimit": 100,
        "xpValueDefense": 4,
        "evasionProbability": 100,
        "bombRate": 16,
        "asset": 2,
        "powerRating": 6
    },
    {
        "key": "TacticalNuke",
        "name": "Tactical Nuke",
        "class": "TacticalNuke",
        "special": "Missile",
        "domain": "Air",
        "militarySupport": true,
        "militaryProduction": true,
        "ignoreBuildingDefense": true,
        "suicide": true,
        "prereqTech": "Fission",
        "techTypes": [
            "Rocketry"
        ],
        "bonusType": "Uranium",
        "cost": 250,
        "moves": 1,
        "airRange": 4,
        "nukeRange": 1,
        "xpValueDefense": 4,
        "evasionProbability": 50,
        "asset": 5,
        "powerRating": 30
    },
    {
        "key": "ICBM",
        "name": "ICBM",
        "class": "ICBM",
        "domain": "Immobile",
        "militarySupport": true,
        "militaryProduction": true,
        "ignoreBuildingDefense": true,
        "nukeImmune": true,
        "suicide": true,
        "prereqTech": "Fission",
        "techTypes": [
            "Rocketry"
        ],
        "bonusType": "Uranium",
        "cost": 500,
        "moves": 1,
        "nukeRange": 1,
        "asset": 10,
        "powerRating": 40
    },
    {
        "key": "GreatProphet",
        "name": "Great Prophet",
        "class": "GreatProphet",
        "special": "People",
        "domain": "Land",
        "goldenAge": true,
        "greatPeoples": {
            "GreatProphet": 1
        },
        "buildings": {
            "TheTempleOfSolomon": 1,
            "TheChurchOfTheNativity": 1,
            "TheMasjidAlHaram": 1,
            "TheKashiVishwanath": 1,
            "TheMahabodhi": 1,
            "TheKongMiao": 1,
            "TheDaiMiao": 1
        },
        "flavors": {
            "Religion": 1
        },
        "cost": -1,
        "moves": 2,
        "baseDiscover": 1000,
        "discoverMultiplier": 2,
        "asset": 5
    },
    {
        "key": "GreatArtist",
        "name": "Great Artist",
        "class": "GreatArtist",
        "special": "People",
        "domain": "Land",
        "goldenAge": true,
        "greatPeoples": {
            "GreatArtist": 1
        },
        "buildings": {
            "CivilizedJewelersInc": 1
        },
        "flavors": {
            "Culture": 1
        },
        "cost": -1,
        "moves": 2,
        "baseDiscover": 1000,
        "discoverMultiplier": 2,
        "greatWorkCulture": 4000,
        "asset": 5
    },
    {
        "key": "GreatScientist",
        "name": "Great Scientist",
        "class": "GreatScientist",
        "special": "People",
        "domain": "Land",
        "goldenAge": true,
        "greatPeoples": {
            "GreatScientist": 1
        },
        "buildings": {
            "StandardEthanol": 1,
            "AluminumCo": 1,
            "Academy": 1
        },
        "flavors": {
            "Science": 1
        },
        "cost": -1,
        "moves": 2,
        "baseDiscover": 1500,
        "discoverMultiplier": 3,
        "asset": 5
    },
    {
        "key": "GreatMerchant",
        "name": "Great Merchant",
        "class": "Merchant",
        "special": "People",
        "domain": "Land",
        "rivalTerritory": true,
        "goldenAge": true,
        "greatPeoples": {
            "GreatMerchant": 1
        },
        "buildings": {
            "CerealMills": 1,
            "SidsSushiCo": 1
        },
        "flavors": {
            "Gold": 1
        },
        "cost": -1,
        "moves": 2,
        "baseDiscover": 1000,
        "discoverMultiplier": 2,
        "baseTrade": 500,
        "tradeMultiplier": 200,
        "asset": 5
    },
    {
        "key": "GreatEngineer",
        "name": "Great Engineer",
        "class": "GreatEngineer",
        "special": "People",
        "domain": "Land",
        "goldenAge": true,
        "greatPeoples": {
            "GreatEngineer": 1
        },
        "buildings": {
            "CreativeConstructions": 1,
            "MiningInc": 1
        },
        "flavors": {
            "Production": 1
        },
        "cost": -1,
        "moves": 2,
        "baseDiscover": 1000,
        "discoverMultiplier": 2,
        "baseHurry": 500,
        "hurryMultiplier": 20,
        "asset": 5
    },
    {
        "key": "GreatGeneral",
        "name": "Great General",
        "class": "GreatGeneral",
        "special": "People",
        "domain": "Land",
        "greatPeoples": {
            "GreatMilitaryInstructor": 1
        },
        "buildings": {
            "MilitaryAcademy": 1
        },
        "flavors": {
            "Military": 1
        },
        "cost": -1,
        "moves": 2,
        "asset": 5,
        "leaderPromotion": "LeadByWarlord",
        "leaderExperience": 20
    },
    {
        "key": "GreatSpy",
        "name": "Great Spy",
        "class": "GreatSpy",
        "special": "People",
        "domain": "Land",
        "rivalTerritory": true,
        "goldenAge": true,
        "invisible": true,
        "greatPeoples": {
            "GreatSpy": 1
        },
        "buildings": {
            "ScotlandYard": 1
        },
        "flavors": {
            "Espionage": 1
        },
        "cost": -1,
        "moves": 2,
        "espionagePoints": 3000,
        "asset": 5
    }
];
exports.default = exports.units;
//# sourceMappingURL=units.js.map