"use strict";
// Made by tools/make-tables.py from Beyond the Sword 3.19: change that, not this.
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildings = void 0;
exports.buildings = [
    {
        "key": "Palace",
        "name": "Palace",
        "buildingClass": "Palace",
        "capital": true,
        "governmentCenter": true,
        "nukeImmune": true,
        "cost": 160,
        "hurryCostModifier": 50,
        "citiesPrereq": 4,
        "happiness": 1,
        "yieldChanges": {
            "commerce": 8
        },
        "commerceChanges": {
            "espionage": 4
        },
        "obsoleteSafeCommerceChanges": {
            "culture": 2
        }
    },
    {
        "key": "ForbiddenPalace",
        "name": "Forbidden Palace",
        "buildingClass": "ForbiddenPalace",
        "greatPeopleUnitClass": "GreatSpy",
        "greatPeopleRateChange": 1,
        "governmentCenter": true,
        "nukeImmune": true,
        "cost": 200,
        "hurryCostModifier": 50,
        "citiesPrereq": 8,
        "asset": 8,
        "obsoleteSafeCommerceChanges": {
            "culture": 4
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "prereqBuildingClasses": {
            "Courthouse": 4
        },
        "buildingClassNeededs": {
            "Courthouse": 1
        },
        "flavors": {
            "Gold": 10,
            "Espionage": 2
        }
    },
    {
        "key": "Versailles",
        "name": "Versailles",
        "buildingClass": "Versailles",
        "maxStartEra": "Industrial",
        "prereqTech": "DivineRight",
        "greatPeopleUnitClass": "Merchant",
        "greatPeopleRateChange": 2,
        "teamShare": true,
        "governmentCenter": true,
        "nukeImmune": true,
        "cost": 800,
        "hurryCostModifier": 100,
        "conquestProb": 100,
        "asset": 16,
        "obsoleteSafeCommerceChanges": {
            "culture": 10
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "bonusProductionModifiers": {
            "Marble": 100
        },
        "flavors": {
            "Gold": 10
        }
    },
    {
        "key": "Walls",
        "name": "Walls",
        "buildingClass": "Walls",
        "obsoleteTech": "Rifling",
        "prereqTech": "Masonry",
        "productionTraits": {
            "Protective": 100
        },
        "cost": 50,
        "defense": 50,
        "bombardDefense": 50,
        "asset": 1,
        "powerRating": 2,
        "bonusProductionModifiers": {
            "Stone": 100
        },
        "flavors": {
            "Military": 10
        }
    },
    {
        "key": "Dun",
        "name": "Dun",
        "buildingClass": "Walls",
        "obsoleteTech": "Rifling",
        "prereqTech": "Masonry",
        "productionTraits": {
            "Protective": 100
        },
        "freePromotion": "GuerillaI",
        "cost": 50,
        "defense": 50,
        "bombardDefense": 50,
        "asset": 1,
        "powerRating": 3,
        "bonusProductionModifiers": {
            "Stone": 100
        },
        "flavors": {
            "Military": 10
        }
    },
    {
        "key": "Castle",
        "name": "Castle",
        "buildingClass": "Castle",
        "obsoleteTech": "Economics",
        "prereqTech": "Engineering",
        "productionTraits": {
            "Protective": 100
        },
        "cost": 100,
        "tradeRoutes": 1,
        "defense": 50,
        "bombardDefense": 25,
        "asset": 2,
        "powerRating": 2,
        "obsoleteSafeCommerceChanges": {
            "culture": 1
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceModifiers": {
            "espionage": 25
        },
        "bonusProductionModifiers": {
            "Stone": 100
        },
        "buildingClassNeededs": {
            "Walls": 1
        },
        "flavors": {
            "Military": 6,
            "Gold": 4,
            "Espionage": 4
        }
    },
    {
        "key": "Citadel",
        "name": "Citadel",
        "buildingClass": "Castle",
        "obsoleteTech": "Economics",
        "prereqTech": "Engineering",
        "productionTraits": {
            "Protective": 100
        },
        "cost": 100,
        "tradeRoutes": 1,
        "defense": 50,
        "bombardDefense": 25,
        "asset": 2,
        "powerRating": 3,
        "obsoleteSafeCommerceChanges": {
            "culture": 1
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceModifiers": {
            "espionage": 25
        },
        "bonusProductionModifiers": {
            "Stone": 100
        },
        "unitCombatFreeExperiences": {
            "Siege": 5
        },
        "buildingClassNeededs": {
            "Walls": 1
        },
        "flavors": {
            "Military": 6,
            "Gold": 4,
            "Espionage": 4
        }
    },
    {
        "key": "Barracks",
        "name": "Barracks",
        "buildingClass": "Barracks",
        "productionTraits": {
            "Aggressive": 100
        },
        "cost": 50,
        "asset": 2,
        "powerRating": 3,
        "domainFreeExperiences": {
            "Land": 3
        },
        "flavors": {
            "Military": 10
        }
    },
    {
        "key": "Ikhanda",
        "name": "Ikhanda",
        "buildingClass": "Barracks",
        "productionTraits": {
            "Aggressive": 100
        },
        "cost": 60,
        "maintenanceModifier": -20,
        "asset": 3,
        "powerRating": 3,
        "domainFreeExperiences": {
            "Land": 3
        },
        "flavors": {
            "Military": 6,
            "Gold": 4
        }
    },
    {
        "key": "Stable",
        "name": "Stable",
        "buildingClass": "Stable",
        "obsoleteTech": "AdvancedFlight",
        "prereqTech": "HorsebackRiding",
        "cost": 60,
        "asset": 2,
        "powerRating": 2,
        "unitCombatFreeExperiences": {
            "Mounted": 2
        },
        "flavors": {
            "Military": 10
        }
    },
    {
        "key": "Ger",
        "name": "Ger",
        "buildingClass": "Stable",
        "obsoleteTech": "AdvancedFlight",
        "prereqTech": "HorsebackRiding",
        "cost": 60,
        "asset": 2,
        "powerRating": 4,
        "unitCombatFreeExperiences": {
            "Mounted": 4
        },
        "flavors": {
            "Military": 10
        }
    },
    {
        "key": "Bunker",
        "name": "Bunker",
        "buildingClass": "Bunker",
        "prereqTech": "Electricity",
        "nukeImmune": true,
        "cost": 100,
        "conquestProb": 66,
        "airModifier": -50,
        "asset": 1,
        "flavors": {
            "Military": 10
        }
    },
    {
        "key": "BombShelters",
        "name": "Bomb Shelters",
        "buildingClass": "BombShelters",
        "specialBuildingType": "BombShelter",
        "prereqTech": "Electricity",
        "nukeImmune": true,
        "cost": 100,
        "conquestProb": 66,
        "nukeModifier": -50,
        "asset": 1,
        "flavors": {
            "Military": 10
        }
    },
    {
        "key": "Granary",
        "name": "Granary",
        "buildingClass": "Granary",
        "freeStartEra": "Medieval",
        "prereqTech": "Pottery",
        "productionTraits": {
            "Expansive": 100
        },
        "cost": 60,
        "conquestProb": 66,
        "foodKept": 50,
        "asset": 3,
        "bonusHealthChanges": {
            "Corn": 1,
            "Rice": 1,
            "Wheat": 1
        },
        "flavors": {
            "Growth": 10
        }
    },
    {
        "key": "Terrace",
        "name": "Terrace",
        "buildingClass": "Granary",
        "freeStartEra": "Medieval",
        "prereqTech": "Pottery",
        "productionTraits": {
            "Expansive": 100
        },
        "cost": 60,
        "conquestProb": 66,
        "foodKept": 50,
        "asset": 4,
        "obsoleteSafeCommerceChanges": {
            "culture": 2
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "bonusHealthChanges": {
            "Corn": 1,
            "Rice": 1,
            "Wheat": 1
        },
        "flavors": {
            "Growth": 10
        }
    },
    {
        "key": "Aqueduct",
        "name": "Aqueduct",
        "buildingClass": "Aqueduct",
        "freeStartEra": "Renaissance",
        "prereqTech": "Mathematics",
        "techTypes": [
            "Masonry"
        ],
        "cost": 100,
        "conquestProb": 66,
        "health": 2,
        "asset": 4,
        "flavors": {
            "Growth": 10
        }
    },
    {
        "key": "Hammam",
        "name": "Hammam",
        "buildingClass": "Aqueduct",
        "freeStartEra": "Renaissance",
        "prereqTech": "Mathematics",
        "techTypes": [
            "Masonry"
        ],
        "cost": 100,
        "conquestProb": 66,
        "health": 2,
        "happiness": 2,
        "asset": 5,
        "flavors": {
            "Growth": 10
        }
    },
    {
        "key": "Baray",
        "name": "Baray",
        "buildingClass": "Aqueduct",
        "freeStartEra": "Renaissance",
        "prereqTech": "Mathematics",
        "techTypes": [
            "Masonry"
        ],
        "cost": 100,
        "conquestProb": 66,
        "health": 2,
        "asset": 5,
        "yieldChanges": {
            "food": 1
        },
        "flavors": {
            "Growth": 10
        }
    },
    {
        "key": "Hospital",
        "name": "Hospital",
        "buildingClass": "Hospital",
        "prereqTech": "Medicine",
        "cost": 200,
        "conquestProb": 66,
        "healRateChange": 10,
        "health": 3,
        "asset": 5,
        "flavors": {
            "Growth": 10
        }
    },
    {
        "key": "RecyclingCenter",
        "name": "Recycling Center",
        "buildingClass": "RecyclingCenter",
        "prereqTech": "Ecology",
        "buildingOnlyHealthy": true,
        "cost": 300,
        "conquestProb": 66,
        "asset": 6,
        "flavors": {
            "Growth": 10
        }
    },
    {
        "key": "Lighthouse",
        "name": "Lighthouse",
        "buildingClass": "Lighthouse",
        "freeStartEra": "Medieval",
        "prereqTech": "Sailing",
        "productionTraits": {
            "Organized": 100
        },
        "water": true,
        "cost": 60,
        "minAreaSize": 10,
        "conquestProb": 66,
        "asset": 3,
        "seaPlotYieldChanges": {
            "food": 1
        },
        "flavors": {
            "Growth": 10
        }
    },
    {
        "key": "TradingPost",
        "name": "Trading Post",
        "buildingClass": "Lighthouse",
        "freeStartEra": "Medieval",
        "prereqTech": "Sailing",
        "productionTraits": {
            "Organized": 100
        },
        "freePromotion": "NavigationI",
        "water": true,
        "cost": 60,
        "minAreaSize": 10,
        "conquestProb": 66,
        "asset": 3,
        "powerRating": 1,
        "seaPlotYieldChanges": {
            "food": 1
        },
        "flavors": {
            "Growth": 10
        }
    },
    {
        "key": "Harbor",
        "name": "Harbor",
        "buildingClass": "Harbor",
        "freeStartEra": "Industrial",
        "prereqTech": "Compass",
        "productionTraits": {
            "Expansive": 100
        },
        "water": true,
        "cost": 80,
        "minAreaSize": 10,
        "conquestProb": 66,
        "tradeRouteModifier": 50,
        "asset": 4,
        "bonusHealthChanges": {
            "Clam": 1,
            "Crab": 1,
            "Fish": 1
        },
        "flavors": {
            "Gold": 10
        }
    },
    {
        "key": "Cothon",
        "name": "Cothon",
        "buildingClass": "Harbor",
        "freeStartEra": "Industrial",
        "prereqTech": "Compass",
        "productionTraits": {
            "Expansive": 100
        },
        "water": true,
        "cost": 100,
        "minAreaSize": 10,
        "conquestProb": 66,
        "tradeRoutes": 1,
        "tradeRouteModifier": 50,
        "asset": 6,
        "bonusHealthChanges": {
            "Clam": 1,
            "Crab": 1,
            "Fish": 1
        },
        "flavors": {
            "Gold": 10
        }
    },
    {
        "key": "CustomsHouse",
        "name": "Customs House",
        "buildingClass": "CustomsHouse",
        "prereqTech": "Economics",
        "water": true,
        "cost": 180,
        "minAreaSize": 10,
        "conquestProb": 66,
        "foreignTradeRouteModifier": 100,
        "asset": 4,
        "buildingClassNeededs": {
            "Harbor": 1
        },
        "flavors": {
            "Gold": 10
        }
    },
    {
        "key": "Feitoria",
        "name": "Feitoria",
        "buildingClass": "CustomsHouse",
        "prereqTech": "Economics",
        "water": true,
        "cost": 180,
        "minAreaSize": 10,
        "conquestProb": 66,
        "foreignTradeRouteModifier": 100,
        "asset": 4,
        "seaPlotYieldChanges": {
            "commerce": 1
        },
        "buildingClassNeededs": {
            "Harbor": 1
        },
        "flavors": {
            "Gold": 10
        }
    },
    {
        "key": "Drydock",
        "name": "Drydock",
        "buildingClass": "Drydock",
        "prereqTech": "Steel",
        "productionTraits": {
            "Aggressive": 100
        },
        "water": true,
        "cost": 120,
        "minAreaSize": 20,
        "conquestProb": 66,
        "health": -1,
        "asset": 1,
        "powerRating": 2,
        "domainFreeExperiences": {
            "Sea": 4
        },
        "domainProductionModifiers": {
            "Sea": 50
        },
        "flavors": {
            "Production": 10
        }
    },
    {
        "key": "Airport",
        "name": "Airport",
        "buildingClass": "Airport",
        "prereqTech": "Flight",
        "cost": 250,
        "airlift": 1,
        "airUnitCapacity": 4,
        "health": -1,
        "tradeRoutes": 1,
        "asset": 5,
        "domainFreeExperiences": {
            "Air": 3
        },
        "flavors": {
            "Gold": 10
        }
    },
    {
        "key": "Forge",
        "name": "Forge",
        "buildingClass": "Forge",
        "freeStartEra": "Renaissance",
        "prereqTech": "MetalCasting",
        "productionTraits": {
            "Industrious": 100
        },
        "cost": 120,
        "conquestProb": 66,
        "health": -1,
        "asset": 4,
        "powerRating": 2,
        "yieldModifiers": {
            "production": 25
        },
        "specialistCounts": {
            "Engineer": 1
        },
        "bonusHappinessChanges": {
            "Gems": 1,
            "Gold": 1,
            "Silver": 1
        },
        "flavors": {
            "Production": 10
        }
    },
    {
        "key": "Mint",
        "name": "Mint",
        "buildingClass": "Forge",
        "freeStartEra": "Renaissance",
        "prereqTech": "MetalCasting",
        "productionTraits": {
            "Industrious": 100
        },
        "cost": 120,
        "conquestProb": 66,
        "health": -1,
        "asset": 5,
        "powerRating": 2,
        "yieldModifiers": {
            "production": 25
        },
        "commerceModifiers": {
            "gold": 10
        },
        "specialistCounts": {
            "Engineer": 1
        },
        "bonusHappinessChanges": {
            "Gems": 1,
            "Gold": 1,
            "Silver": 1
        },
        "flavors": {
            "Production": 5,
            "Gold": 3
        }
    },
    {
        "key": "Factory",
        "name": "Factory",
        "buildingClass": "Factory",
        "freeStartEra": "Future",
        "prereqTech": "AssemblyLine",
        "productionTraits": {
            "Organized": 100
        },
        "cost": 250,
        "conquestProb": 66,
        "health": -1,
        "asset": 6,
        "powerRating": 2,
        "yieldModifiers": {
            "production": 25
        },
        "powerYieldModifiers": {
            "production": 50
        },
        "specialistCounts": {
            "Engineer": 2
        },
        "bonusHealthChanges": {
            "Oil": -2,
            "Coal": -2
        },
        "flavors": {
            "Production": 10
        }
    },
    {
        "key": "AssemblyPlant",
        "name": "Assembly Plant",
        "buildingClass": "Factory",
        "freeStartEra": "Future",
        "prereqTech": "AssemblyLine",
        "productionTraits": {
            "Organized": 100
        },
        "cost": 250,
        "conquestProb": 66,
        "health": -1,
        "asset": 6,
        "powerRating": 2,
        "yieldModifiers": {
            "production": 25
        },
        "powerYieldModifiers": {
            "production": 50
        },
        "specialistCounts": {
            "Engineer": 4
        },
        "bonusHealthChanges": {
            "Oil": -2,
            "Coal": -2
        },
        "bonusProductionModifiers": {
            "Coal": 50
        },
        "flavors": {
            "Production": 10
        }
    },
    {
        "key": "CoalPlant",
        "name": "Coal Plant",
        "buildingClass": "CoalPlant",
        "prereqTech": "AssemblyLine",
        "powerBonus": "Coal",
        "dirtyPower": true,
        "cost": 150,
        "conquestProb": 66,
        "buildingClassNeededs": {
            "Factory": 1
        },
        "flavors": {
            "Production": 10
        }
    },
    {
        "key": "ShalePlant",
        "name": "Shale Plant",
        "buildingClass": "CoalPlant",
        "prereqTech": "AssemblyLine",
        "power": true,
        "dirtyPower": true,
        "cost": 150,
        "conquestProb": 66,
        "powerRating": 1,
        "yieldModifiers": {
            "production": 10
        },
        "buildingClassNeededs": {
            "Factory": 1
        },
        "flavors": {
            "Production": 10
        }
    },
    {
        "key": "HydroPlant",
        "name": "Hydro Plant",
        "buildingClass": "HydroPlant",
        "prereqTech": "Plastics",
        "river": true,
        "power": true,
        "cost": 200,
        "conquestProb": 66,
        "buildingClassNeededs": {
            "Factory": 1
        },
        "flavors": {
            "Production": 10
        }
    },
    {
        "key": "NuclearPlant",
        "name": "Nuclear Plant",
        "buildingClass": "NuclearPlant",
        "prereqTech": "Fission",
        "powerBonus": "Uranium",
        "cost": 250,
        "conquestProb": 66,
        "nukeExplosionRand": 2000,
        "buildingClassNeededs": {
            "Factory": 1
        },
        "flavors": {
            "Production": 10
        }
    },
    {
        "key": "IndustrialPark",
        "name": "Industrial Park",
        "buildingClass": "IndustrialPark",
        "prereqTech": "Industrialism",
        "cost": 200,
        "conquestProb": 66,
        "health": -2,
        "asset": 6,
        "powerRating": 2,
        "specialistCounts": {
            "Engineer": 2
        },
        "freeSpecialistCounts": {
            "Engineer": 1
        },
        "bonusHealthChanges": {
            "Oil": -1,
            "Coal": -1
        },
        "buildingClassNeededs": {
            "Factory": 1
        },
        "flavors": {
            "Production": 10
        }
    },
    {
        "key": "Monument",
        "name": "Monument",
        "buildingClass": "Obelisk",
        "obsoleteTech": "Astronomy",
        "prereqTech": "Mysticism",
        "happinessTraits": {
            "Charismatic": 1
        },
        "neverCapture": true,
        "cost": 30,
        "asset": 2,
        "obsoleteSafeCommerceChanges": {
            "culture": 1
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "flavors": {
            "Culture": 10
        }
    },
    {
        "key": "Obelisk",
        "name": "Obelisk",
        "buildingClass": "Obelisk",
        "obsoleteTech": "Astronomy",
        "prereqTech": "Mysticism",
        "happinessTraits": {
            "Charismatic": 1
        },
        "neverCapture": true,
        "cost": 30,
        "asset": 3,
        "obsoleteSafeCommerceChanges": {
            "culture": 1
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "specialistCounts": {
            "Priest": 2
        },
        "flavors": {
            "Culture": 10
        }
    },
    {
        "key": "Stele",
        "name": "Stele",
        "buildingClass": "Obelisk",
        "obsoleteTech": "Astronomy",
        "prereqTech": "Mysticism",
        "happinessTraits": {
            "Charismatic": 1
        },
        "neverCapture": true,
        "cost": 30,
        "asset": 3,
        "obsoleteSafeCommerceChanges": {
            "culture": 1
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceModifiers": {
            "culture": 25
        },
        "flavors": {
            "Culture": 10
        }
    },
    {
        "key": "TotemPole",
        "name": "Totem Pole",
        "buildingClass": "Obelisk",
        "obsoleteTech": "Astronomy",
        "prereqTech": "Mysticism",
        "happinessTraits": {
            "Charismatic": 1
        },
        "neverCapture": true,
        "cost": 30,
        "asset": 2,
        "powerRating": 1,
        "obsoleteSafeCommerceChanges": {
            "culture": 1
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "unitCombatFreeExperiences": {
            "Archer": 3
        },
        "flavors": {
            "Culture": 10
        }
    },
    {
        "key": "PublicTransportation",
        "name": "Public Transportation",
        "buildingClass": "PublicTransportation",
        "prereqTech": "Combustion",
        "cost": 150,
        "health": 1,
        "asset": 5,
        "bonusHealthChanges": {
            "Oil": 1
        },
        "flavors": {
            "Growth": 10
        }
    },
    {
        "key": "Academy",
        "name": "Academy",
        "buildingClass": "Academy",
        "cost": -1,
        "conquestProb": 100,
        "asset": 6,
        "obsoleteSafeCommerceChanges": {
            "culture": 4
        },
        "commerceModifiers": {
            "research": 50
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "flavors": {
            "Science": 10
        }
    },
    {
        "key": "Library",
        "name": "Library",
        "buildingClass": "Library",
        "freeStartEra": "Modern",
        "prereqTech": "Writing",
        "productionTraits": {
            "Creative": 100
        },
        "neverCapture": true,
        "cost": 90,
        "asset": 3,
        "obsoleteSafeCommerceChanges": {
            "culture": 2
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceModifiers": {
            "research": 25
        },
        "specialistCounts": {
            "Scientist": 2
        },
        "flavors": {
            "Science": 10
        }
    },
    {
        "key": "Madrassa",
        "name": "Madrassa",
        "buildingClass": "Library",
        "freeStartEra": "Modern",
        "prereqTech": "Writing",
        "productionTraits": {
            "Creative": 100
        },
        "neverCapture": true,
        "cost": 90,
        "asset": 5,
        "obsoleteSafeCommerceChanges": {
            "culture": 4
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceModifiers": {
            "research": 25
        },
        "specialistCounts": {
            "Scientist": 2,
            "Priest": 2
        },
        "flavors": {
            "Science": 10
        }
    },
    {
        "key": "University",
        "name": "University",
        "buildingClass": "University",
        "prereqTech": "Education",
        "productionTraits": {
            "Philosophical": 100
        },
        "neverCapture": true,
        "cost": 200,
        "asset": 4,
        "obsoleteSafeCommerceChanges": {
            "culture": 3
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceModifiers": {
            "research": 25
        },
        "buildingClassNeededs": {
            "Library": 1
        },
        "flavors": {
            "Science": 10
        }
    },
    {
        "key": "Seowon",
        "name": "Seowon",
        "buildingClass": "University",
        "prereqTech": "Education",
        "productionTraits": {
            "Philosophical": 100
        },
        "neverCapture": true,
        "cost": 200,
        "asset": 6,
        "obsoleteSafeCommerceChanges": {
            "culture": 3
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceModifiers": {
            "research": 35
        },
        "buildingClassNeededs": {
            "Library": 1
        },
        "flavors": {
            "Science": 10
        }
    },
    {
        "key": "Observatory",
        "name": "Observatory",
        "buildingClass": "Observatory",
        "prereqTech": "Astronomy",
        "cost": 150,
        "conquestProb": 66,
        "asset": 5,
        "commerceModifiers": {
            "research": 25
        },
        "specialistCounts": {
            "Scientist": 1
        },
        "flavors": {
            "Science": 10
        }
    },
    {
        "key": "Salon",
        "name": "Salon",
        "buildingClass": "Observatory",
        "prereqTech": "Astronomy",
        "cost": 150,
        "conquestProb": 66,
        "asset": 5,
        "commerceModifiers": {
            "research": 25
        },
        "specialistCounts": {
            "Scientist": 1
        },
        "freeSpecialistCounts": {
            "Artist": 1
        },
        "flavors": {
            "Science": 10
        }
    },
    {
        "key": "Laboratory",
        "name": "Laboratory",
        "buildingClass": "Laboratory",
        "prereqTech": "Superconductors",
        "cost": 250,
        "conquestProb": 66,
        "health": -1,
        "spaceProductionModifier": 50,
        "asset": 6,
        "commerceModifiers": {
            "research": 25
        },
        "specialistCounts": {
            "Scientist": 1
        },
        "buildingClassNeededs": {
            "Observatory": 1
        },
        "flavors": {
            "Science": 10
        }
    },
    {
        "key": "ResearchInstitute",
        "name": "Research Institute",
        "buildingClass": "Laboratory",
        "prereqTech": "Superconductors",
        "cost": 250,
        "conquestProb": 66,
        "health": -1,
        "spaceProductionModifier": 50,
        "asset": 8,
        "commerceModifiers": {
            "research": 25
        },
        "specialistCounts": {
            "Scientist": 1
        },
        "freeSpecialistCounts": {
            "Scientist": 2
        },
        "buildingClassNeededs": {
            "Observatory": 1
        },
        "flavors": {
            "Science": 10
        }
    },
    {
        "key": "Theatre",
        "name": "Theatre",
        "buildingClass": "Theatre",
        "prereqTech": "Drama",
        "productionTraits": {
            "Creative": 100
        },
        "neverCapture": true,
        "cost": 50,
        "asset": 3,
        "obsoleteSafeCommerceChanges": {
            "culture": 3
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceHappinesses": {
            "culture": 10
        },
        "specialistCounts": {
            "Artist": 2
        },
        "bonusHappinessChanges": {
            "Dye": 1
        },
        "flavors": {
            "Culture": 10
        }
    },
    {
        "key": "Pavilion",
        "name": "Pavilion",
        "buildingClass": "Theatre",
        "prereqTech": "Drama",
        "productionTraits": {
            "Creative": 100
        },
        "neverCapture": true,
        "cost": 50,
        "asset": 4,
        "obsoleteSafeCommerceChanges": {
            "culture": 3
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceModifiers": {
            "culture": 25
        },
        "commerceHappinesses": {
            "culture": 10
        },
        "specialistCounts": {
            "Artist": 2
        },
        "bonusHappinessChanges": {
            "Dye": 1
        },
        "flavors": {
            "Culture": 10
        }
    },
    {
        "key": "Hippodrome",
        "name": "Hippodrome",
        "buildingClass": "Theatre",
        "prereqTech": "Drama",
        "productionTraits": {
            "Creative": 100
        },
        "neverCapture": true,
        "cost": 50,
        "happiness": 1,
        "asset": 4,
        "obsoleteSafeCommerceChanges": {
            "culture": 3
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceHappinesses": {
            "culture": 20
        },
        "bonusHappinessChanges": {
            "Horse": 1
        },
        "flavors": {
            "Growth": 10
        }
    },
    {
        "key": "Colosseum",
        "name": "Colosseum",
        "buildingClass": "Colosseum",
        "prereqTech": "Construction",
        "productionTraits": {
            "Creative": 100
        },
        "cost": 80,
        "conquestProb": 66,
        "happiness": 1,
        "asset": 4,
        "commerceHappinesses": {
            "culture": 5
        }
    },
    {
        "key": "Odeon",
        "name": "Odeon",
        "buildingClass": "Colosseum",
        "prereqTech": "Construction",
        "productionTraits": {
            "Creative": 100
        },
        "cost": 80,
        "happiness": 2,
        "asset": 5,
        "obsoleteSafeCommerceChanges": {
            "culture": 3
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceHappinesses": {
            "culture": 5
        },
        "specialistCounts": {
            "Artist": 2
        },
        "bonusHappinessChanges": {
            "HitSingles": 1
        }
    },
    {
        "key": "BallCourt",
        "name": "Ball Court",
        "buildingClass": "Colosseum",
        "prereqTech": "Construction",
        "productionTraits": {
            "Creative": 100
        },
        "cost": 80,
        "conquestProb": 66,
        "happiness": 3,
        "asset": 5,
        "commerceHappinesses": {
            "culture": 5
        }
    },
    {
        "key": "Garden",
        "name": "Garden",
        "buildingClass": "Colosseum",
        "prereqTech": "Construction",
        "productionTraits": {
            "Creative": 100
        },
        "cost": 80,
        "conquestProb": 66,
        "health": 2,
        "happiness": 1,
        "asset": 5,
        "commerceHappinesses": {
            "culture": 5
        }
    },
    {
        "key": "BroadcastTower",
        "name": "Broadcast Tower",
        "buildingClass": "BroadcastTower",
        "prereqTech": "MassMedia",
        "happinessTraits": {
            "Charismatic": 1
        },
        "cost": 175,
        "conquestProb": 66,
        "asset": 5,
        "commerceModifiers": {
            "culture": 50
        },
        "commerceHappinesses": {
            "culture": 10
        },
        "specialistCounts": {
            "Artist": 2
        },
        "bonusHappinessChanges": {
            "HitMusicals": 1,
            "HitSingles": 1,
            "HitMovies": 1
        },
        "flavors": {
            "Culture": 10
        }
    },
    {
        "key": "Market",
        "name": "Market",
        "buildingClass": "Market",
        "freeStartEra": "Industrial",
        "prereqTech": "Currency",
        "cost": 150,
        "conquestProb": 66,
        "asset": 3,
        "commerceModifiers": {
            "gold": 25
        },
        "specialistCounts": {
            "Merchant": 2
        },
        "bonusHappinessChanges": {
            "Fur": 1,
            "Ivory": 1,
            "Silk": 1,
            "Whale": 1
        },
        "flavors": {
            "Gold": 10
        }
    },
    {
        "key": "Forum",
        "name": "Forum",
        "buildingClass": "Market",
        "freeStartEra": "Industrial",
        "prereqTech": "Currency",
        "cost": 150,
        "conquestProb": 66,
        "greatPeopleRateModifier": 25,
        "asset": 4,
        "commerceModifiers": {
            "gold": 25
        },
        "specialistCounts": {
            "Merchant": 2
        },
        "bonusHappinessChanges": {
            "Fur": 1,
            "Ivory": 1,
            "Silk": 1,
            "Whale": 1
        },
        "flavors": {
            "Gold": 10
        }
    },
    {
        "key": "Grocer",
        "name": "Grocer",
        "buildingClass": "Grocer",
        "prereqTech": "Guilds",
        "techTypes": [
            "Currency"
        ],
        "cost": 150,
        "conquestProb": 66,
        "asset": 4,
        "commerceModifiers": {
            "gold": 25
        },
        "specialistCounts": {
            "Merchant": 2
        },
        "bonusHealthChanges": {
            "Spices": 1,
            "Sugar": 1,
            "Wine": 1,
            "Banana": 1
        },
        "flavors": {
            "Gold": 10
        }
    },
    {
        "key": "Apothecary",
        "name": "Apothecary",
        "buildingClass": "Grocer",
        "prereqTech": "Guilds",
        "techTypes": [
            "Currency"
        ],
        "cost": 150,
        "conquestProb": 66,
        "health": 2,
        "asset": 6,
        "commerceModifiers": {
            "gold": 25
        },
        "specialistCounts": {
            "Merchant": 2
        },
        "bonusHealthChanges": {
            "Spices": 1,
            "Sugar": 1,
            "Wine": 1,
            "Banana": 1
        },
        "flavors": {
            "Gold": 10
        }
    },
    {
        "key": "Bank",
        "name": "Bank",
        "buildingClass": "Bank",
        "prereqTech": "Banking",
        "cost": 200,
        "conquestProb": 66,
        "asset": 5,
        "commerceModifiers": {
            "gold": 50
        },
        "flavors": {
            "Gold": 10
        }
    },
    {
        "key": "StockExchange",
        "name": "Stock Exchange",
        "buildingClass": "Bank",
        "prereqTech": "Banking",
        "cost": 200,
        "conquestProb": 66,
        "asset": 7,
        "commerceModifiers": {
            "gold": 65
        },
        "flavors": {
            "Gold": 10
        }
    },
    {
        "key": "Supermarket",
        "name": "Supermarket",
        "buildingClass": "Supermarket",
        "prereqTech": "Refrigeration",
        "cost": 150,
        "conquestProb": 66,
        "asset": 6,
        "yieldChanges": {
            "food": 1
        },
        "bonusHealthChanges": {
            "Cow": 1,
            "Deer": 1,
            "Pig": 1,
            "Sheep": 1
        },
        "buildingClassNeededs": {
            "Grocer": 1
        },
        "flavors": {
            "Growth": 10
        }
    },
    {
        "key": "Mall",
        "name": "Mall",
        "buildingClass": "Supermarket",
        "prereqTech": "Refrigeration",
        "cost": 150,
        "conquestProb": 66,
        "asset": 8,
        "yieldChanges": {
            "food": 1
        },
        "commerceModifiers": {
            "gold": 20
        },
        "bonusHealthChanges": {
            "Cow": 1,
            "Deer": 1,
            "Pig": 1,
            "Sheep": 1
        },
        "bonusHappinessChanges": {
            "HitMusicals": 1,
            "HitSingles": 1,
            "HitMovies": 1
        },
        "buildingClassNeededs": {
            "Grocer": 1
        },
        "flavors": {
            "Growth": 10
        }
    },
    {
        "key": "Courthouse",
        "name": "Courthouse",
        "buildingClass": "Courthouse",
        "freeStartEra": "Modern",
        "prereqTech": "CodeOfLaws",
        "productionTraits": {
            "Organized": 100
        },
        "cost": 120,
        "conquestProb": 66,
        "maintenanceModifier": -50,
        "asset": 4,
        "commerceChanges": {
            "espionage": 2
        },
        "specialistCounts": {
            "Spy": 1
        },
        "flavors": {
            "Gold": 10,
            "Espionage": 3
        }
    },
    {
        "key": "SacrificialAltar",
        "name": "Sacrificial Altar",
        "buildingClass": "Courthouse",
        "freeStartEra": "Modern",
        "prereqTech": "CodeOfLaws",
        "productionTraits": {
            "Organized": 100
        },
        "hurryAngerModifier": -50,
        "cost": 90,
        "conquestProb": 66,
        "maintenanceModifier": -50,
        "asset": 5,
        "commerceChanges": {
            "espionage": 2
        },
        "specialistCounts": {
            "Spy": 1
        },
        "flavors": {
            "Gold": 10,
            "Espionage": 3
        }
    },
    {
        "key": "Rathaus",
        "name": "Rathaus",
        "buildingClass": "Courthouse",
        "freeStartEra": "Modern",
        "prereqTech": "CodeOfLaws",
        "productionTraits": {
            "Organized": 100
        },
        "cost": 120,
        "conquestProb": 66,
        "maintenanceModifier": -75,
        "asset": 5,
        "commerceChanges": {
            "espionage": 2
        },
        "specialistCounts": {
            "Spy": 1
        },
        "flavors": {
            "Gold": 10,
            "Espionage": 3
        }
    },
    {
        "key": "Ziggurat",
        "name": "Ziggurat",
        "buildingClass": "Courthouse",
        "freeStartEra": "Modern",
        "prereqTech": "Priesthood",
        "productionTraits": {
            "Organized": 100
        },
        "cost": 90,
        "conquestProb": 66,
        "maintenanceModifier": -50,
        "asset": 4,
        "commerceChanges": {
            "espionage": 2
        },
        "specialistCounts": {
            "Spy": 1
        },
        "flavors": {
            "Gold": 10,
            "Espionage": 3
        }
    },
    {
        "key": "Jail",
        "name": "Jail",
        "buildingClass": "Jail",
        "freeStartEra": "Modern",
        "prereqTech": "Constitution",
        "cost": 120,
        "conquestProb": 66,
        "warWearinessModifier": -25,
        "asset": 1,
        "commerceChanges": {
            "espionage": 4
        },
        "commerceModifiers": {
            "espionage": 50
        },
        "specialistCounts": {
            "Spy": 2
        },
        "flavors": {
            "Espionage": 10,
            "Military": 6
        }
    },
    {
        "key": "Mausoleum",
        "name": "Mausoleum",
        "buildingClass": "Jail",
        "freeStartEra": "Modern",
        "prereqTech": "Constitution",
        "cost": 120,
        "conquestProb": 66,
        "warWearinessModifier": -25,
        "happiness": 2,
        "asset": 3,
        "commerceChanges": {
            "espionage": 4
        },
        "commerceModifiers": {
            "espionage": 50
        },
        "specialistCounts": {
            "Spy": 2
        },
        "flavors": {
            "Espionage": 10,
            "Military": 6
        }
    },
    {
        "key": "Levee",
        "name": "Levee",
        "buildingClass": "Levee",
        "prereqTech": "SteamPower",
        "river": true,
        "cost": 180,
        "conquestProb": 66,
        "asset": 2,
        "powerRating": 2,
        "riverPlotYieldChanges": {
            "production": 1
        },
        "flavors": {
            "Production": 10
        }
    },
    {
        "key": "Dike",
        "name": "Dike",
        "buildingClass": "Levee",
        "prereqTech": "SteamPower",
        "water": true,
        "river": true,
        "cost": 180,
        "conquestProb": 66,
        "asset": 4,
        "powerRating": 2,
        "seaPlotYieldChanges": {
            "production": 1
        },
        "riverPlotYieldChanges": {
            "production": 1
        },
        "flavors": {
            "Production": 10
        }
    },
    {
        "key": "IntelligenceAgency",
        "name": "Intelligence Agency",
        "buildingClass": "IntelligenceAgency",
        "prereqTech": "Communism",
        "cost": 180,
        "conquestProb": 66,
        "asset": 5,
        "commerceChanges": {
            "espionage": 8
        },
        "commerceModifiers": {
            "espionage": 50
        },
        "specialistCounts": {
            "Spy": 2
        },
        "flavors": {
            "Espionage": 10
        }
    },
    {
        "key": "SecurityBureau",
        "name": "Security Bureau",
        "buildingClass": "SecurityBureau",
        "prereqTech": "Democracy",
        "cost": 220,
        "conquestProb": 66,
        "espionageDefense": 50,
        "asset": 5,
        "commerceChanges": {
            "espionage": 8
        },
        "specialistCounts": {
            "Spy": 2
        },
        "flavors": {
            "Espionage": 10
        }
    },
    {
        "key": "JewishTemple",
        "name": "Jewish Temple",
        "buildingClass": "JewishTemple",
        "specialBuildingType": "Temple",
        "religionType": "Judaism",
        "prereqReligion": "Judaism",
        "neverCapture": true,
        "cost": 80,
        "happiness": 1,
        "asset": 4,
        "obsoleteSafeCommerceChanges": {
            "culture": 1
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "specialistCounts": {
            "Priest": 1
        },
        "flavors": {
            "Religion": 10
        }
    },
    {
        "key": "JewishSynagogue",
        "name": "Jewish Synagogue",
        "buildingClass": "JewishSynagogue",
        "specialBuildingType": "Cathedral",
        "religionType": "Judaism",
        "prereqReligion": "Judaism",
        "neverCapture": true,
        "cost": 300,
        "stateReligionHappiness": 2,
        "asset": 6,
        "commerceModifiers": {
            "culture": 50
        },
        "specialistCounts": {
            "Priest": 2
        },
        "bonusHappinessChanges": {
            "Incense": 1
        },
        "bonusProductionModifiers": {
            "Stone": 100
        },
        "prereqBuildingClasses": {
            "JewishTemple": 2
        },
        "flavors": {
            "Religion": 10
        }
    },
    {
        "key": "JewishMonastery",
        "name": "Jewish Monastery",
        "buildingClass": "JewishMonastery",
        "specialBuildingType": "Monastery",
        "religionType": "Judaism",
        "prereqReligion": "Judaism",
        "neverCapture": true,
        "cost": 60,
        "asset": 3,
        "obsoleteSafeCommerceChanges": {
            "culture": 2
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceModifiers": {
            "research": 10
        },
        "flavors": {
            "Religion": 10
        }
    },
    {
        "key": "TheTempleOfSolomon",
        "name": "The Temple of Solomon",
        "buildingClass": "TheTempleOfSolomon",
        "holyCity": "Judaism",
        "religionType": "Judaism",
        "globalReligionCommerce": "Judaism",
        "greatPeopleUnitClass": "GreatProphet",
        "greatPeopleRateChange": 1,
        "nukeImmune": true,
        "cost": -1,
        "conquestProb": 100,
        "asset": 8,
        "obsoleteSafeCommerceChanges": {
            "culture": 4
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "religionChanges": {
            "Judaism": 1
        },
        "specialistCounts": {
            "Priest": 3
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "flavors": {
            "Religion": 10
        }
    },
    {
        "key": "ChristianTemple",
        "name": "Christian Temple",
        "buildingClass": "ChristianTemple",
        "specialBuildingType": "Temple",
        "religionType": "Christianity",
        "prereqReligion": "Christianity",
        "neverCapture": true,
        "cost": 80,
        "happiness": 1,
        "asset": 4,
        "obsoleteSafeCommerceChanges": {
            "culture": 1
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "specialistCounts": {
            "Priest": 1
        },
        "flavors": {
            "Religion": 10
        }
    },
    {
        "key": "ChristianCathedral",
        "name": "Christian Cathedral",
        "buildingClass": "ChristianCathedral",
        "specialBuildingType": "Cathedral",
        "religionType": "Christianity",
        "prereqReligion": "Christianity",
        "neverCapture": true,
        "cost": 300,
        "stateReligionHappiness": 2,
        "asset": 6,
        "commerceModifiers": {
            "culture": 50
        },
        "specialistCounts": {
            "Priest": 2
        },
        "bonusHappinessChanges": {
            "Incense": 1
        },
        "bonusProductionModifiers": {
            "Stone": 100
        },
        "prereqBuildingClasses": {
            "ChristianTemple": 2
        },
        "flavors": {
            "Religion": 10
        }
    },
    {
        "key": "ChristianMonastery",
        "name": "Christian Monastery",
        "buildingClass": "ChristianMonastery",
        "specialBuildingType": "Monastery",
        "religionType": "Christianity",
        "prereqReligion": "Christianity",
        "neverCapture": true,
        "cost": 60,
        "asset": 3,
        "obsoleteSafeCommerceChanges": {
            "culture": 2
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceModifiers": {
            "research": 10
        },
        "flavors": {
            "Religion": 10
        }
    },
    {
        "key": "TheChurchOfTheNativity",
        "name": "The Church of the Nativity",
        "buildingClass": "TheChurchOfTheNativity",
        "holyCity": "Christianity",
        "religionType": "Christianity",
        "globalReligionCommerce": "Christianity",
        "greatPeopleUnitClass": "GreatProphet",
        "greatPeopleRateChange": 1,
        "nukeImmune": true,
        "cost": -1,
        "conquestProb": 100,
        "asset": 8,
        "obsoleteSafeCommerceChanges": {
            "culture": 4
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "religionChanges": {
            "Christianity": 1
        },
        "specialistCounts": {
            "Priest": 3
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "flavors": {
            "Religion": 10
        }
    },
    {
        "key": "IslamicTemple",
        "name": "Islamic Temple",
        "buildingClass": "IslamicTemple",
        "specialBuildingType": "Temple",
        "religionType": "Islam",
        "prereqReligion": "Islam",
        "neverCapture": true,
        "cost": 80,
        "happiness": 1,
        "asset": 4,
        "obsoleteSafeCommerceChanges": {
            "culture": 1
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "specialistCounts": {
            "Priest": 1
        },
        "flavors": {
            "Religion": 10
        }
    },
    {
        "key": "IslamicMosque",
        "name": "Islamic Mosque",
        "buildingClass": "IslamicMosque",
        "specialBuildingType": "Cathedral",
        "religionType": "Islam",
        "prereqReligion": "Islam",
        "neverCapture": true,
        "cost": 300,
        "stateReligionHappiness": 2,
        "asset": 6,
        "commerceModifiers": {
            "culture": 50
        },
        "specialistCounts": {
            "Priest": 2
        },
        "bonusHappinessChanges": {
            "Incense": 1
        },
        "bonusProductionModifiers": {
            "Marble": 100
        },
        "prereqBuildingClasses": {
            "IslamicTemple": 2
        },
        "flavors": {
            "Religion": 10
        }
    },
    {
        "key": "IslamicMonastery",
        "name": "Islamic Monastery",
        "buildingClass": "IslamicMonastery",
        "specialBuildingType": "Monastery",
        "religionType": "Islam",
        "prereqReligion": "Islam",
        "neverCapture": true,
        "cost": 60,
        "asset": 3,
        "obsoleteSafeCommerceChanges": {
            "culture": 2
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceModifiers": {
            "research": 10
        },
        "flavors": {
            "Religion": 10
        }
    },
    {
        "key": "TheMasjidAlHaram",
        "name": "The Masjid al-Haram",
        "buildingClass": "TheMasjidAlHaram",
        "holyCity": "Islam",
        "religionType": "Islam",
        "globalReligionCommerce": "Islam",
        "greatPeopleUnitClass": "GreatProphet",
        "greatPeopleRateChange": 1,
        "nukeImmune": true,
        "cost": -1,
        "conquestProb": 100,
        "asset": 8,
        "obsoleteSafeCommerceChanges": {
            "culture": 4
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "religionChanges": {
            "Islam": 1
        },
        "specialistCounts": {
            "Priest": 3
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "flavors": {
            "Religion": 10
        }
    },
    {
        "key": "HinduTemple",
        "name": "Hindu Temple",
        "buildingClass": "HinduTemple",
        "specialBuildingType": "Temple",
        "religionType": "Hinduism",
        "prereqReligion": "Hinduism",
        "neverCapture": true,
        "cost": 80,
        "happiness": 1,
        "asset": 4,
        "obsoleteSafeCommerceChanges": {
            "culture": 1
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "specialistCounts": {
            "Priest": 1
        },
        "flavors": {
            "Religion": 10
        }
    },
    {
        "key": "HinduMandir",
        "name": "Hindu Mandir",
        "buildingClass": "HinduMandir",
        "specialBuildingType": "Cathedral",
        "religionType": "Hinduism",
        "prereqReligion": "Hinduism",
        "neverCapture": true,
        "cost": 300,
        "stateReligionHappiness": 2,
        "asset": 6,
        "commerceModifiers": {
            "culture": 50
        },
        "specialistCounts": {
            "Priest": 2
        },
        "bonusHappinessChanges": {
            "Incense": 1
        },
        "bonusProductionModifiers": {
            "Marble": 100
        },
        "prereqBuildingClasses": {
            "HinduTemple": 2
        },
        "flavors": {
            "Religion": 10
        }
    },
    {
        "key": "HinduMonastery",
        "name": "Hindu Monastery",
        "buildingClass": "HinduMonastery",
        "specialBuildingType": "Monastery",
        "religionType": "Hinduism",
        "prereqReligion": "Hinduism",
        "neverCapture": true,
        "cost": 60,
        "asset": 3,
        "obsoleteSafeCommerceChanges": {
            "culture": 2
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceModifiers": {
            "research": 10
        },
        "flavors": {
            "Religion": 10
        }
    },
    {
        "key": "TheKashiVishwanath",
        "name": "The Kashi Vishwanath",
        "buildingClass": "TheKashiVishwanath",
        "holyCity": "Hinduism",
        "religionType": "Hinduism",
        "globalReligionCommerce": "Hinduism",
        "greatPeopleUnitClass": "GreatProphet",
        "greatPeopleRateChange": 1,
        "nukeImmune": true,
        "cost": -1,
        "conquestProb": 100,
        "asset": 8,
        "obsoleteSafeCommerceChanges": {
            "culture": 4
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "religionChanges": {
            "Hinduism": 1
        },
        "specialistCounts": {
            "Priest": 3
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "flavors": {
            "Religion": 10
        }
    },
    {
        "key": "BuddhistTemple",
        "name": "Buddhist Temple",
        "buildingClass": "BuddhistTemple",
        "specialBuildingType": "Temple",
        "religionType": "Buddhism",
        "prereqReligion": "Buddhism",
        "neverCapture": true,
        "cost": 80,
        "happiness": 1,
        "asset": 4,
        "obsoleteSafeCommerceChanges": {
            "culture": 1
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "specialistCounts": {
            "Priest": 1
        },
        "flavors": {
            "Religion": 10
        }
    },
    {
        "key": "BuddhistStupa",
        "name": "Buddhist Stupa",
        "buildingClass": "BuddhistStupa",
        "specialBuildingType": "Cathedral",
        "religionType": "Buddhism",
        "prereqReligion": "Buddhism",
        "neverCapture": true,
        "cost": 300,
        "stateReligionHappiness": 2,
        "asset": 6,
        "commerceModifiers": {
            "culture": 50
        },
        "specialistCounts": {
            "Priest": 2
        },
        "bonusHappinessChanges": {
            "Incense": 1
        },
        "bonusProductionModifiers": {
            "Copper": 100
        },
        "prereqBuildingClasses": {
            "BuddhistTemple": 2
        },
        "flavors": {
            "Religion": 10
        }
    },
    {
        "key": "BuddhistMonastery",
        "name": "Buddhist Monastery",
        "buildingClass": "BuddhistMonastery",
        "specialBuildingType": "Monastery",
        "religionType": "Buddhism",
        "prereqReligion": "Buddhism",
        "neverCapture": true,
        "cost": 60,
        "asset": 3,
        "obsoleteSafeCommerceChanges": {
            "culture": 2
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceModifiers": {
            "research": 10
        },
        "flavors": {
            "Religion": 10
        }
    },
    {
        "key": "TheMahabodhi",
        "name": "The Mahabodhi",
        "buildingClass": "TheMahabodhi",
        "holyCity": "Buddhism",
        "religionType": "Buddhism",
        "globalReligionCommerce": "Buddhism",
        "greatPeopleUnitClass": "GreatProphet",
        "greatPeopleRateChange": 1,
        "nukeImmune": true,
        "cost": -1,
        "conquestProb": 100,
        "asset": 8,
        "obsoleteSafeCommerceChanges": {
            "culture": 4
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "religionChanges": {
            "Buddhism": 1
        },
        "specialistCounts": {
            "Priest": 3
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "flavors": {
            "Religion": 10
        }
    },
    {
        "key": "ConfucianTemple",
        "name": "Confucian Temple",
        "buildingClass": "ConfucianTemple",
        "specialBuildingType": "Temple",
        "religionType": "Confucianism",
        "prereqReligion": "Confucianism",
        "neverCapture": true,
        "cost": 80,
        "happiness": 1,
        "asset": 4,
        "obsoleteSafeCommerceChanges": {
            "culture": 1
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "specialistCounts": {
            "Priest": 1
        },
        "flavors": {
            "Religion": 10
        }
    },
    {
        "key": "ConfucianAcademy",
        "name": "Confucian Academy",
        "buildingClass": "ConfucianAcademy",
        "specialBuildingType": "Cathedral",
        "religionType": "Confucianism",
        "prereqReligion": "Confucianism",
        "neverCapture": true,
        "cost": 300,
        "stateReligionHappiness": 2,
        "asset": 6,
        "commerceModifiers": {
            "culture": 50
        },
        "specialistCounts": {
            "Priest": 2
        },
        "bonusHappinessChanges": {
            "Incense": 1
        },
        "bonusProductionModifiers": {
            "Copper": 100
        },
        "prereqBuildingClasses": {
            "ConfucianTemple": 2
        },
        "flavors": {
            "Religion": 10
        }
    },
    {
        "key": "ConfucianMonastery",
        "name": "Confucian Monastery",
        "buildingClass": "ConfucianMonastery",
        "specialBuildingType": "Monastery",
        "religionType": "Confucianism",
        "prereqReligion": "Confucianism",
        "neverCapture": true,
        "cost": 60,
        "asset": 3,
        "obsoleteSafeCommerceChanges": {
            "culture": 2
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceModifiers": {
            "research": 10
        },
        "flavors": {
            "Religion": 10
        }
    },
    {
        "key": "TheKongMiao",
        "name": "The Kong Miao",
        "buildingClass": "TheKongMiao",
        "holyCity": "Confucianism",
        "religionType": "Confucianism",
        "globalReligionCommerce": "Confucianism",
        "greatPeopleUnitClass": "GreatProphet",
        "greatPeopleRateChange": 1,
        "nukeImmune": true,
        "cost": -1,
        "conquestProb": 100,
        "asset": 8,
        "obsoleteSafeCommerceChanges": {
            "culture": 4
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "religionChanges": {
            "Confucianism": 1
        },
        "specialistCounts": {
            "Priest": 3
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "flavors": {
            "Religion": 10
        }
    },
    {
        "key": "TaoistTemple",
        "name": "Taoist Temple",
        "buildingClass": "TaoistTemple",
        "specialBuildingType": "Temple",
        "religionType": "Taoism",
        "prereqReligion": "Taoism",
        "neverCapture": true,
        "cost": 80,
        "happiness": 1,
        "asset": 4,
        "obsoleteSafeCommerceChanges": {
            "culture": 1
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "specialistCounts": {
            "Priest": 1
        },
        "flavors": {
            "Religion": 10
        }
    },
    {
        "key": "TaoistPagoda",
        "name": "Taoist Pagoda",
        "buildingClass": "TaoistPagoda",
        "specialBuildingType": "Cathedral",
        "religionType": "Taoism",
        "prereqReligion": "Taoism",
        "neverCapture": true,
        "cost": 300,
        "stateReligionHappiness": 2,
        "asset": 6,
        "commerceModifiers": {
            "culture": 50
        },
        "specialistCounts": {
            "Priest": 2
        },
        "bonusHappinessChanges": {
            "Incense": 1
        },
        "bonusProductionModifiers": {
            "Copper": 100
        },
        "prereqBuildingClasses": {
            "TaoistTemple": 2
        },
        "flavors": {
            "Religion": 10
        }
    },
    {
        "key": "TaoistMonastery",
        "name": "Taoist Monastery",
        "buildingClass": "TaoistMonastery",
        "specialBuildingType": "Monastery",
        "religionType": "Taoism",
        "prereqReligion": "Taoism",
        "neverCapture": true,
        "cost": 60,
        "asset": 3,
        "obsoleteSafeCommerceChanges": {
            "culture": 2
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceModifiers": {
            "research": 10
        },
        "flavors": {
            "Religion": 10
        }
    },
    {
        "key": "TheDaiMiao",
        "name": "The Dai Miao",
        "buildingClass": "TheDaiMiao",
        "holyCity": "Taoism",
        "religionType": "Taoism",
        "globalReligionCommerce": "Taoism",
        "greatPeopleUnitClass": "GreatProphet",
        "greatPeopleRateChange": 1,
        "nukeImmune": true,
        "cost": -1,
        "conquestProb": 100,
        "asset": 8,
        "obsoleteSafeCommerceChanges": {
            "culture": 4
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "religionChanges": {
            "Taoism": 1
        },
        "specialistCounts": {
            "Priest": 3
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "flavors": {
            "Religion": 10
        }
    },
    {
        "key": "HeroicEpic",
        "name": "Heroic Epic",
        "buildingClass": "HeroicEpic",
        "maxStartEra": "Renaissance",
        "prereqTech": "Literature",
        "greatPeopleUnitClass": "GreatArtist",
        "greatPeopleRateChange": 1,
        "cost": 200,
        "hurryCostModifier": 50,
        "levelPrereq": 4,
        "militaryProductionModifier": 100,
        "asset": 8,
        "powerRating": 8,
        "obsoleteSafeCommerceChanges": {
            "culture": 4
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "bonusProductionModifiers": {
            "Marble": 100
        },
        "buildingClassNeededs": {
            "Barracks": 1
        },
        "flavors": {
            "Military": 10
        }
    },
    {
        "key": "NationalEpic",
        "name": "National Epic",
        "buildingClass": "NationalEpic",
        "maxStartEra": "Renaissance",
        "prereqTech": "Literature",
        "greatPeopleUnitClass": "GreatArtist",
        "greatPeopleRateChange": 1,
        "cost": 250,
        "hurryCostModifier": 50,
        "greatPeopleRateModifier": 100,
        "asset": 8,
        "obsoleteSafeCommerceChanges": {
            "culture": 4
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "bonusProductionModifiers": {
            "Marble": 100
        },
        "buildingClassNeededs": {
            "Library": 1
        },
        "flavors": {
            "Culture": 10
        }
    },
    {
        "key": "GlobeTheatre",
        "name": "Globe Theatre",
        "buildingClass": "GlobeTheatre",
        "prereqTech": "Drama",
        "greatPeopleUnitClass": "GreatArtist",
        "greatPeopleRateChange": 1,
        "noUnhappiness": true,
        "cost": 300,
        "hurryCostModifier": 50,
        "asset": 8,
        "obsoleteSafeCommerceChanges": {
            "culture": 6
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "specialistCounts": {
            "Artist": 3
        },
        "prereqBuildingClasses": {
            "Theatre": 4
        },
        "buildingClassNeededs": {
            "Theatre": 1
        },
        "flavors": {
            "Growth": 10
        }
    },
    {
        "key": "NationalPark",
        "name": "National Park",
        "buildingClass": "NationalPark",
        "prereqTech": "Biology",
        "noBonus": "Coal",
        "greatPeopleUnitClass": "GreatScientist",
        "greatPeopleRateChange": 1,
        "noUnhealthyPopulation": true,
        "cost": 300,
        "hurryCostModifier": 50,
        "asset": 7,
        "obsoleteSafeCommerceChanges": {
            "culture": 3
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "improvementFreeSpecialists": {
            "ForestPreserve": 1
        },
        "flavors": {
            "Growth": 10
        }
    },
    {
        "key": "Hermitage",
        "name": "Hermitage",
        "buildingClass": "Hermitage",
        "prereqTech": "Nationalism",
        "greatPeopleUnitClass": "GreatArtist",
        "greatPeopleRateChange": 1,
        "cost": 300,
        "hurryCostModifier": 50,
        "asset": 8,
        "commerceModifiers": {
            "culture": 100
        },
        "bonusProductionModifiers": {
            "Marble": 100
        },
        "flavors": {
            "Culture": 10
        }
    },
    {
        "key": "OxfordUniversity",
        "name": "Oxford University",
        "buildingClass": "OxfordUniversity",
        "prereqTech": "Education",
        "greatPeopleUnitClass": "GreatScientist",
        "greatPeopleRateChange": 1,
        "cost": 400,
        "hurryCostModifier": 50,
        "asset": 8,
        "obsoleteSafeCommerceChanges": {
            "culture": 4
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceModifiers": {
            "research": 100
        },
        "specialistCounts": {
            "Scientist": 3
        },
        "bonusProductionModifiers": {
            "Stone": 100
        },
        "prereqBuildingClasses": {
            "University": 4
        },
        "buildingClassNeededs": {
            "University": 1
        },
        "flavors": {
            "Science": 10
        }
    },
    {
        "key": "WallStreet",
        "name": "Wall Street",
        "buildingClass": "WallStreet",
        "prereqTech": "Corporation",
        "greatPeopleUnitClass": "Merchant",
        "greatPeopleRateChange": 1,
        "cost": 600,
        "hurryCostModifier": 100,
        "asset": 8,
        "commerceModifiers": {
            "gold": 100
        },
        "specialistCounts": {
            "Merchant": 3
        },
        "prereqBuildingClasses": {
            "Bank": 4
        },
        "buildingClassNeededs": {
            "Bank": 1
        },
        "flavors": {
            "Gold": 10
        }
    },
    {
        "key": "Ironworks",
        "name": "Ironworks",
        "buildingClass": "Ironworks",
        "prereqTech": "Steel",
        "greatPeopleUnitClass": "GreatEngineer",
        "greatPeopleRateChange": 1,
        "cost": 700,
        "hurryCostModifier": 100,
        "health": -2,
        "asset": 8,
        "powerRating": 4,
        "specialistCounts": {
            "Engineer": 3
        },
        "prereqBuildingClasses": {
            "Forge": 4
        },
        "buildingClassNeededs": {
            "Forge": 1
        },
        "bonusYieldModifiers": [
            {
                "bonusType": "Coal",
                "yieldModifiers": {
                    "production": 50
                }
            },
            {
                "bonusType": "Iron",
                "yieldModifiers": {
                    "production": 50
                }
            }
        ],
        "flavors": {
            "Production": 10
        }
    },
    {
        "key": "WestPoint",
        "name": "West Point",
        "buildingClass": "WestPoint",
        "prereqTech": "MilitaryTradition",
        "greatPeopleUnitClass": "GreatSpy",
        "greatPeopleRateChange": 1,
        "cost": 800,
        "hurryCostModifier": 100,
        "levelPrereq": 6,
        "experience": 4,
        "asset": 8,
        "powerRating": 8,
        "bonusProductionModifiers": {
            "Stone": 100
        },
        "flavors": {
            "Military": 10,
            "Espionage": 2
        }
    },
    {
        "key": "MtRushmore",
        "name": "Mt. Rushmore",
        "buildingClass": "MtRushmore",
        "prereqTech": "Fascism",
        "greatPeopleUnitClass": "GreatArtist",
        "greatPeopleRateChange": 1,
        "cost": 500,
        "hurryCostModifier": 100,
        "globalWarWearinessModifier": -25,
        "asset": 8,
        "powerRating": 4,
        "obsoleteSafeCommerceChanges": {
            "culture": 4
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "bonusProductionModifiers": {
            "Stone": 100
        },
        "flavors": {
            "Military": 10
        }
    },
    {
        "key": "RedCross",
        "name": "Red Cross",
        "buildingClass": "RedCross",
        "prereqTech": "Medicine",
        "freePromotion": "MedicI",
        "greatPeopleUnitClass": "GreatScientist",
        "greatPeopleRateChange": 1,
        "cost": 600,
        "hurryCostModifier": 100,
        "asset": 8,
        "powerRating": 4,
        "obsoleteSafeCommerceChanges": {
            "culture": 2
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "prereqBuildingClasses": {
            "Hospital": 4
        },
        "buildingClassNeededs": {
            "Hospital": 1
        }
    },
    {
        "key": "ScotlandYard",
        "name": "Scotland Yard",
        "buildingClass": "ScotlandYard",
        "cost": -1,
        "conquestProb": 100,
        "asset": 8,
        "powerRating": 8,
        "commerceModifiers": {
            "espionage": 100
        },
        "flavors": {
            "Espionage": 10
        }
    },
    {
        "key": "ThePyramids",
        "name": "The Pyramids",
        "buildingClass": "ThePyramids",
        "maxStartEra": "Classical",
        "prereqTech": "Masonry",
        "civicOption": "Government",
        "greatPeopleUnitClass": "GreatEngineer",
        "greatPeopleRateChange": 2,
        "teamShare": true,
        "nukeImmune": true,
        "cost": 500,
        "hurryCostModifier": 100,
        "conquestProb": 100,
        "asset": 12,
        "obsoleteSafeCommerceChanges": {
            "culture": 6
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "bonusProductionModifiers": {
            "Stone": 100
        }
    },
    {
        "key": "Stonehenge",
        "name": "Stonehenge",
        "buildingClass": "Stonehenge",
        "maxStartEra": "Ancient",
        "obsoleteTech": "Astronomy",
        "prereqTech": "Mysticism",
        "freeBuilding": "Obelisk",
        "greatPeopleUnitClass": "GreatProphet",
        "greatPeopleRateChange": 2,
        "teamShare": true,
        "nukeImmune": true,
        "cost": 120,
        "hurryCostModifier": 100,
        "conquestProb": 100,
        "asset": 10,
        "obsoleteSafeCommerceChanges": {
            "culture": 8
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "bonusProductionModifiers": {
            "Stone": 100
        },
        "flavors": {
            "Culture": 10
        }
    },
    {
        "key": "TheGreatLibrary",
        "name": "The Great Library",
        "buildingClass": "TheGreatLibrary",
        "maxStartEra": "Medieval",
        "obsoleteTech": "ScientificMethod",
        "prereqTech": "Literature",
        "greatPeopleUnitClass": "GreatScientist",
        "greatPeopleRateChange": 2,
        "teamShare": true,
        "nukeImmune": true,
        "cost": 350,
        "hurryCostModifier": 100,
        "conquestProb": 100,
        "asset": 10,
        "obsoleteSafeCommerceChanges": {
            "culture": 8
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "freeSpecialistCounts": {
            "Scientist": 2
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "bonusProductionModifiers": {
            "Marble": 100
        },
        "buildingClassNeededs": {
            "Library": 1
        },
        "flavors": {
            "Science": 10
        }
    },
    {
        "key": "TheGreatLighthouse",
        "name": "The Great Lighthouse",
        "buildingClass": "TheGreatLighthouse",
        "maxStartEra": "Classical",
        "obsoleteTech": "Corporation",
        "prereqTech": "Sailing",
        "techTypes": [
            "Masonry"
        ],
        "greatPeopleUnitClass": "Merchant",
        "greatPeopleRateChange": 2,
        "teamShare": true,
        "water": true,
        "nukeImmune": true,
        "cost": 200,
        "hurryCostModifier": 100,
        "minAreaSize": 10,
        "conquestProb": 100,
        "coastalTradeRoutes": 2,
        "asset": 10,
        "obsoleteSafeCommerceChanges": {
            "culture": 6
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "buildingClassNeededs": {
            "Lighthouse": 1
        },
        "flavors": {
            "Growth": 10
        }
    },
    {
        "key": "TheHangingGardens",
        "name": "The Hanging Gardens",
        "buildingClass": "TheHangingGardens",
        "maxStartEra": "Medieval",
        "prereqTech": "Mathematics",
        "greatPeopleUnitClass": "GreatEngineer",
        "greatPeopleRateChange": 2,
        "teamShare": true,
        "nukeImmune": true,
        "cost": 300,
        "hurryCostModifier": 100,
        "conquestProb": 100,
        "globalHealth": 1,
        "globalPopulationChange": 1,
        "asset": 10,
        "obsoleteSafeCommerceChanges": {
            "culture": 6
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "bonusProductionModifiers": {
            "Stone": 100
        },
        "buildingClassNeededs": {
            "Aqueduct": 1
        },
        "flavors": {
            "Growth": 10
        }
    },
    {
        "key": "TheColossus",
        "name": "The Colossus",
        "buildingClass": "TheColossus",
        "maxStartEra": "Medieval",
        "obsoleteTech": "Astronomy",
        "prereqTech": "MetalCasting",
        "greatPeopleUnitClass": "Merchant",
        "greatPeopleRateChange": 2,
        "teamShare": true,
        "water": true,
        "nukeImmune": true,
        "cost": 250,
        "hurryCostModifier": 100,
        "minAreaSize": 10,
        "conquestProb": 100,
        "asset": 10,
        "globalSeaPlotYieldChanges": {
            "commerce": 1
        },
        "obsoleteSafeCommerceChanges": {
            "culture": 6
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "bonusProductionModifiers": {
            "Copper": 100
        },
        "buildingClassNeededs": {
            "Forge": 1
        },
        "flavors": {
            "Gold": 10
        }
    },
    {
        "key": "TheOracle",
        "name": "The Oracle",
        "buildingClass": "TheOracle",
        "maxStartEra": "Ancient",
        "prereqTech": "Priesthood",
        "greatPeopleUnitClass": "GreatProphet",
        "greatPeopleRateChange": 2,
        "teamShare": true,
        "nukeImmune": true,
        "cost": 150,
        "hurryCostModifier": 100,
        "conquestProb": 100,
        "freeTechs": 1,
        "asset": 10,
        "obsoleteSafeCommerceChanges": {
            "culture": 8
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "bonusProductionModifiers": {
            "Marble": 100
        },
        "flavors": {
            "Science": 10
        }
    },
    {
        "key": "TheParthenon",
        "name": "The Parthenon",
        "buildingClass": "TheParthenon",
        "maxStartEra": "Classical",
        "obsoleteTech": "ScientificMethod",
        "prereqTech": "Aesthetics",
        "techTypes": [
            "Polytheism"
        ],
        "greatPeopleUnitClass": "GreatArtist",
        "greatPeopleRateChange": 2,
        "teamShare": true,
        "nukeImmune": true,
        "cost": 400,
        "hurryCostModifier": 100,
        "conquestProb": 100,
        "globalGreatPeopleRateModifier": 50,
        "asset": 10,
        "obsoleteSafeCommerceChanges": {
            "culture": 10
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "bonusProductionModifiers": {
            "Marble": 100
        }
    },
    {
        "key": "AngkorWat",
        "name": "Angkor Wat",
        "buildingClass": "AngkorWat",
        "maxStartEra": "Renaissance",
        "obsoleteTech": "Computers",
        "prereqTech": "Philosophy",
        "greatPeopleUnitClass": "GreatProphet",
        "greatPeopleRateChange": 2,
        "teamShare": true,
        "nukeImmune": true,
        "cost": 500,
        "hurryCostModifier": 100,
        "conquestProb": 100,
        "asset": 12,
        "obsoleteSafeCommerceChanges": {
            "culture": 8
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "specialistCounts": {
            "Priest": 3
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "bonusProductionModifiers": {
            "Stone": 100
        },
        "specialistYieldChanges": [
            {
                "specialistType": "Priest",
                "yieldChanges": {
                    "production": 1
                }
            }
        ],
        "flavors": {
            "Religion": 10
        }
    },
    {
        "key": "TheHagiaSophia",
        "name": "The Hagia Sophia",
        "buildingClass": "TheHagiaSophia",
        "maxStartEra": "Medieval",
        "obsoleteTech": "SteamPower",
        "prereqTech": "Theology",
        "greatPeopleUnitClass": "GreatEngineer",
        "greatPeopleRateChange": 2,
        "teamShare": true,
        "nukeImmune": true,
        "cost": 500,
        "hurryCostModifier": 100,
        "conquestProb": 100,
        "workerSpeedModifier": 50,
        "asset": 12,
        "obsoleteSafeCommerceChanges": {
            "culture": 8
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "bonusProductionModifiers": {
            "Marble": 100
        },
        "flavors": {
            "Production": 10
        }
    },
    {
        "key": "ChichenItza",
        "name": "Chichen Itza",
        "buildingClass": "ChichenItza",
        "maxStartEra": "Medieval",
        "obsoleteTech": "Rifling",
        "prereqTech": "CodeOfLaws",
        "greatPeopleUnitClass": "GreatProphet",
        "greatPeopleRateChange": 2,
        "teamShare": true,
        "nukeImmune": true,
        "cost": 500,
        "hurryCostModifier": 100,
        "conquestProb": 100,
        "allCityDefense": 25,
        "asset": 12,
        "powerRating": 8,
        "obsoleteSafeCommerceChanges": {
            "culture": 6
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "bonusProductionModifiers": {
            "Stone": 100
        },
        "flavors": {
            "Production": 10
        }
    },
    {
        "key": "TheSistineChapel",
        "name": "The Sistine Chapel",
        "buildingClass": "TheSistineChapel",
        "maxStartEra": "Renaissance",
        "prereqTech": "Music",
        "greatPeopleUnitClass": "GreatArtist",
        "greatPeopleRateChange": 2,
        "teamShare": true,
        "nukeImmune": true,
        "cost": 600,
        "hurryCostModifier": 100,
        "conquestProb": 100,
        "asset": 14,
        "obsoleteSafeCommerceChanges": {
            "culture": 10
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "specialistExtraCommerces": {
            "culture": 2
        },
        "stateReligionCommerces": {
            "culture": 5
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "bonusProductionModifiers": {
            "Marble": 100
        },
        "flavors": {
            "Culture": 10
        }
    },
    {
        "key": "TheSpiralMinaret",
        "name": "The Spiral Minaret",
        "buildingClass": "TheSpiralMinaret",
        "maxStartEra": "Renaissance",
        "obsoleteTech": "Computers",
        "prereqTech": "DivineRight",
        "greatPeopleUnitClass": "GreatProphet",
        "greatPeopleRateChange": 2,
        "teamShare": true,
        "nukeImmune": true,
        "cost": 550,
        "hurryCostModifier": 100,
        "conquestProb": 100,
        "asset": 14,
        "obsoleteSafeCommerceChanges": {
            "culture": 8
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "stateReligionCommerces": {
            "gold": 2
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "bonusProductionModifiers": {
            "Stone": 100
        },
        "flavors": {
            "Religion": 10
        }
    },
    {
        "key": "NotreDame",
        "name": "Notre Dame",
        "buildingClass": "NotreDame",
        "maxStartEra": "Renaissance",
        "prereqTech": "Engineering",
        "greatPeopleUnitClass": "GreatArtist",
        "greatPeopleRateChange": 2,
        "teamShare": true,
        "nukeImmune": true,
        "cost": 550,
        "hurryCostModifier": 100,
        "conquestProb": 100,
        "areaHappiness": 2,
        "asset": 14,
        "obsoleteSafeCommerceChanges": {
            "culture": 10
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "bonusProductionModifiers": {
            "Stone": 100
        },
        "flavors": {
            "Growth": 10
        }
    },
    {
        "key": "TheTajMahal",
        "name": "The Taj Mahal",
        "buildingClass": "TheTajMahal",
        "maxStartEra": "Industrial",
        "prereqTech": "Nationalism",
        "greatPeopleUnitClass": "GreatArtist",
        "greatPeopleRateChange": 2,
        "teamShare": true,
        "goldenAge": true,
        "nukeImmune": true,
        "cost": 700,
        "hurryCostModifier": 100,
        "conquestProb": 100,
        "asset": 14,
        "obsoleteSafeCommerceChanges": {
            "culture": 10
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "bonusProductionModifiers": {
            "Marble": 100
        },
        "flavors": {
            "Growth": 10
        }
    },
    {
        "key": "TheKremlin",
        "name": "The Kremlin",
        "buildingClass": "TheKremlin",
        "obsoleteTech": "FiberOptics",
        "prereqTech": "Communism",
        "greatPeopleUnitClass": "GreatSpy",
        "greatPeopleRateChange": 2,
        "teamShare": true,
        "nukeImmune": true,
        "cost": 800,
        "hurryCostModifier": 200,
        "conquestProb": 100,
        "globalHurryModifier": -33,
        "asset": 16,
        "specialistCounts": {
            "Spy": 2
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "bonusProductionModifiers": {
            "Stone": 100
        },
        "flavors": {
            "Military": 8,
            "Espionage": 5
        }
    },
    {
        "key": "TheEiffelTower",
        "name": "The Eiffel Tower",
        "buildingClass": "TheEiffelTower",
        "prereqTech": "Radio",
        "freeBuilding": "BroadcastTower",
        "greatPeopleUnitClass": "Merchant",
        "greatPeopleRateChange": 2,
        "teamShare": true,
        "nukeImmune": true,
        "cost": 1250,
        "hurryCostModifier": 200,
        "conquestProb": 100,
        "asset": 16,
        "obsoleteSafeCommerceChanges": {
            "culture": 6
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "bonusProductionModifiers": {
            "Iron": 100
        },
        "buildingClassNeededs": {
            "Forge": 1
        },
        "flavors": {
            "Culture": 10
        }
    },
    {
        "key": "TheStatueOfLiberty",
        "name": "The Statue of Liberty",
        "buildingClass": "TheStatueOfLiberty",
        "maxStartEra": "Industrial",
        "prereqTech": "Democracy",
        "greatPeopleUnitClass": "Merchant",
        "greatPeopleRateChange": 2,
        "teamShare": true,
        "nukeImmune": true,
        "cost": 1500,
        "hurryCostModifier": 200,
        "conquestProb": 100,
        "areaFreeSpecialist": 1,
        "asset": 16,
        "obsoleteSafeCommerceChanges": {
            "culture": 6
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "bonusProductionModifiers": {
            "Copper": 100
        },
        "buildingClassNeededs": {
            "Forge": 1
        },
        "flavors": {
            "Growth": 10
        }
    },
    {
        "key": "Broadway",
        "name": "Broadway",
        "buildingClass": "Broadway",
        "prereqTech": "Electricity",
        "freeBonus": "HitMusicals",
        "numFreeBonuses": -1,
        "greatPeopleUnitClass": "GreatArtist",
        "greatPeopleRateChange": 2,
        "teamShare": true,
        "nukeImmune": true,
        "cost": 800,
        "hurryCostModifier": 200,
        "conquestProb": 100,
        "asset": 18,
        "commerceModifiers": {
            "culture": 50
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "flavors": {
            "Growth": 10
        }
    },
    {
        "key": "RockNRoll",
        "name": "Rock N Roll",
        "buildingClass": "RockNRoll",
        "prereqTech": "Radio",
        "freeBonus": "HitSingles",
        "numFreeBonuses": -1,
        "greatPeopleUnitClass": "GreatArtist",
        "greatPeopleRateChange": 2,
        "teamShare": true,
        "nukeImmune": true,
        "cost": 800,
        "hurryCostModifier": 200,
        "conquestProb": 100,
        "asset": 18,
        "commerceModifiers": {
            "culture": 50
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "flavors": {
            "Growth": 10
        }
    },
    {
        "key": "Hollywood",
        "name": "Hollywood",
        "buildingClass": "Hollywood",
        "prereqTech": "MassMedia",
        "freeBonus": "HitMovies",
        "numFreeBonuses": -1,
        "greatPeopleUnitClass": "GreatArtist",
        "greatPeopleRateChange": 2,
        "teamShare": true,
        "nukeImmune": true,
        "cost": 1000,
        "hurryCostModifier": 200,
        "conquestProb": 100,
        "asset": 18,
        "commerceModifiers": {
            "culture": 50
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "flavors": {
            "Growth": 10
        }
    },
    {
        "key": "TheThreeGorgesDam",
        "name": "The Three Gorges Dam",
        "buildingClass": "TheThreeGorgesDam",
        "prereqTech": "Plastics",
        "greatPeopleUnitClass": "GreatEngineer",
        "greatPeopleRateChange": 2,
        "teamShare": true,
        "river": true,
        "areaCleanPower": true,
        "nukeImmune": true,
        "cost": 1750,
        "hurryCostModifier": 200,
        "conquestProb": 100,
        "asset": 20,
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "flavors": {
            "Production": 10
        }
    },
    {
        "key": "ThePentagon",
        "name": "The Pentagon",
        "buildingClass": "ThePentagon",
        "prereqTech": "AssemblyLine",
        "greatPeopleUnitClass": "GreatSpy",
        "greatPeopleRateChange": 2,
        "teamShare": true,
        "nukeImmune": true,
        "cost": 1250,
        "hurryCostModifier": 200,
        "conquestProb": 100,
        "globalExperience": 2,
        "asset": 20,
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "flavors": {
            "Military": 10,
            "Espionage": 2
        }
    },
    {
        "key": "TheUnitedNations",
        "name": "The United Nations",
        "buildingClass": "TheUnitedNations",
        "victoryPrereq": "Diplomatic",
        "prereqTech": "MassMedia",
        "greatPeopleUnitClass": "Merchant",
        "greatPeopleRateChange": 2,
        "teamShare": true,
        "diploVoteType": "Un",
        "forceTeamVoteEligible": true,
        "nukeImmune": true,
        "cost": 1000,
        "hurryCostModifier": 300,
        "conquestProb": 100,
        "teamsPrereq": 3,
        "asset": 20,
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        }
    },
    {
        "key": "TheSpaceElevator",
        "name": "The Space Elevator",
        "buildingClass": "TheSpaceElevator",
        "victoryPrereq": "SpaceRace",
        "prereqTech": "Robotics",
        "techTypes": [
            "Satellites"
        ],
        "greatPeopleUnitClass": "GreatScientist",
        "greatPeopleRateChange": 2,
        "teamShare": true,
        "nukeImmune": true,
        "cost": 2000,
        "hurryCostModifier": 300,
        "conquestProb": 100,
        "maxLatitude": 30,
        "globalSpaceProductionModifier": 50,
        "asset": 20,
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "bonusProductionModifiers": {
            "Aluminum": 100
        },
        "flavors": {
            "Science": 10
        }
    },
    {
        "key": "MilitaryAcademy",
        "name": "Military Academy",
        "buildingClass": "MilitaryAcademy",
        "prereqTech": "MilitaryScience",
        "cost": -1,
        "conquestProb": 100,
        "militaryProductionModifier": 50,
        "asset": 6,
        "powerRating": 6,
        "obsoleteSafeCommerceChanges": {
            "culture": 3
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "flavors": {
            "Military": 10
        }
    },
    {
        "key": "TheTempleOfArtemis",
        "name": "The Temple of Artemis",
        "buildingClass": "TheTempleOfArtemis",
        "maxStartEra": "Classical",
        "obsoleteTech": "ScientificMethod",
        "prereqTech": "Polytheism",
        "greatPeopleUnitClass": "Merchant",
        "greatPeopleRateChange": 2,
        "nukeImmune": true,
        "cost": 350,
        "hurryCostModifier": 100,
        "conquestProb": 100,
        "tradeRouteModifier": 100,
        "asset": 10,
        "obsoleteSafeCommerceChanges": {
            "culture": 8
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "freeSpecialistCounts": {
            "Priest": 1
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "bonusProductionModifiers": {
            "Marble": 100
        },
        "flavors": {
            "Gold": 10
        }
    },
    {
        "key": "UniversityOfSankore",
        "name": "University of Sankore",
        "buildingClass": "UniversityOfSankore",
        "maxStartEra": "Renaissance",
        "obsoleteTech": "Computers",
        "prereqTech": "Paper",
        "greatPeopleUnitClass": "GreatScientist",
        "greatPeopleRateChange": 2,
        "teamShare": true,
        "nukeImmune": true,
        "cost": 550,
        "hurryCostModifier": 100,
        "conquestProb": 100,
        "asset": 14,
        "obsoleteSafeCommerceChanges": {
            "culture": 8
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "stateReligionCommerces": {
            "research": 2
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "bonusProductionModifiers": {
            "Stone": 100
        },
        "flavors": {
            "Religion": 10
        }
    },
    {
        "key": "TheGreatWall",
        "name": "The Great Wall",
        "buildingClass": "TheGreatWall",
        "maxStartEra": "Ancient",
        "prereqTech": "Masonry",
        "greatPeopleUnitClass": "GreatSpy",
        "greatPeopleRateChange": 2,
        "borderObstacle": true,
        "teamShare": true,
        "nukeImmune": true,
        "cost": 150,
        "hurryCostModifier": 100,
        "conquestProb": 100,
        "domesticGreatGeneralRateModifier": 100,
        "asset": 5,
        "powerRating": 10,
        "obsoleteSafeCommerceChanges": {
            "culture": 2
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "bonusProductionModifiers": {
            "Stone": 100
        },
        "flavors": {
            "Military": 8
        }
    },
    {
        "key": "TheStatueOfZeus",
        "name": "The Statue of Zeus",
        "buildingClass": "TheStatueOfZeus",
        "maxStartEra": "Ancient",
        "prereqTech": "Aesthetics",
        "greatPeopleUnitClass": "GreatArtist",
        "greatPeopleRateChange": 2,
        "teamShare": true,
        "nukeImmune": true,
        "cost": 300,
        "hurryCostModifier": 100,
        "conquestProb": 100,
        "enemyWarWearinessModifier": 100,
        "asset": 8,
        "powerRating": 4,
        "obsoleteSafeCommerceChanges": {
            "culture": 10
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "bonusProductionModifiers": {
            "Ivory": 100
        },
        "prereqBuildingClasses": {
            "Obelisk": 2
        },
        "flavors": {
            "Military": 8
        }
    },
    {
        "key": "MausoleumOfMaussollos",
        "name": "Mausoleum of Maussollos",
        "buildingClass": "MausoleumOfMaussollos",
        "maxStartEra": "Medieval",
        "prereqTech": "Calendar",
        "greatPeopleUnitClass": "GreatArtist",
        "greatPeopleRateChange": 2,
        "teamShare": true,
        "nukeImmune": true,
        "cost": 450,
        "hurryCostModifier": 100,
        "conquestProb": 100,
        "goldenAgeModifier": 50,
        "asset": 12,
        "obsoleteSafeCommerceChanges": {
            "culture": 10
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "bonusProductionModifiers": {
            "Marble": 100
        }
    },
    {
        "key": "CristoRedentor",
        "name": "Cristo Redentor",
        "buildingClass": "CristoRedentor",
        "prereqTech": "Radio",
        "productionTraits": {
            "Spiritual": 100
        },
        "greatPeopleUnitClass": "GreatEngineer",
        "greatPeopleRateChange": 2,
        "teamShare": true,
        "nukeImmune": true,
        "cost": 1000,
        "hurryCostModifier": 100,
        "conquestProb": 100,
        "anarchyModifier": -100,
        "asset": 5,
        "powerRating": 10,
        "obsoleteSafeCommerceChanges": {
            "culture": 5
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        }
    },
    {
        "key": "ShwedagonPaya",
        "name": "Shwedagon Paya",
        "buildingClass": "ShwedagonPaya",
        "maxStartEra": "Renaissance",
        "prereqTech": "Aesthetics",
        "techTypes": [
            "Meditation"
        ],
        "civicOption": "Religion",
        "greatPeopleUnitClass": "GreatProphet",
        "greatPeopleRateChange": 2,
        "teamShare": true,
        "nukeImmune": true,
        "cost": 450,
        "hurryCostModifier": 100,
        "conquestProb": 100,
        "asset": 12,
        "obsoleteSafeCommerceChanges": {
            "culture": 8
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "bonusProductionModifiers": {
            "Gold": 100
        },
        "flavors": {
            "Religion": 10
        }
    },
    {
        "key": "MoaiStatues",
        "name": "Moai Statues",
        "buildingClass": "MoaiStatues",
        "maxStartEra": "Ancient",
        "prereqTech": "Sailing",
        "greatPeopleUnitClass": "GreatProphet",
        "greatPeopleRateChange": 1,
        "water": true,
        "nukeImmune": true,
        "cost": 250,
        "hurryCostModifier": 100,
        "minAreaSize": 10,
        "asset": 5,
        "powerRating": 10,
        "seaPlotYieldChanges": {
            "production": 1
        },
        "obsoleteSafeCommerceChanges": {
            "culture": 4
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "bonusProductionModifiers": {
            "Stone": 100
        },
        "flavors": {
            "Production": 8
        }
    },
    {
        "key": "CerealMills",
        "name": "Cereal Mills",
        "buildingClass": "CerealMills",
        "foundsCorporation": "CerealMills",
        "globalCorporationCommerce": "CerealMills",
        "prereqTech": "Refrigeration",
        "techTypes": [
            "Corporation"
        ],
        "greatPeopleUnitClass": "Merchant",
        "greatPeopleRateChange": 1,
        "nukeImmune": true,
        "cost": -1,
        "conquestProb": 100,
        "asset": 8,
        "obsoleteSafeCommerceChanges": {
            "culture": 2
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "flavors": {
            "Gold": 10
        }
    },
    {
        "key": "SidsSushiCo",
        "name": "Sid's Sushi Co",
        "buildingClass": "SidsSushiCo",
        "foundsCorporation": "SidsSushiCo",
        "globalCorporationCommerce": "SidsSushiCo",
        "prereqTech": "Medicine",
        "techTypes": [
            "Corporation"
        ],
        "greatPeopleUnitClass": "Merchant",
        "greatPeopleRateChange": 1,
        "nukeImmune": true,
        "cost": -1,
        "conquestProb": 100,
        "asset": 8,
        "obsoleteSafeCommerceChanges": {
            "culture": 2
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "flavors": {
            "Gold": 10
        }
    },
    {
        "key": "StandardEthanol",
        "name": "Standard Ethanol",
        "buildingClass": "StandardEthanol",
        "foundsCorporation": "StandardEthanol",
        "globalCorporationCommerce": "StandardEthanol",
        "prereqTech": "Plastics",
        "techTypes": [
            "Corporation"
        ],
        "greatPeopleUnitClass": "GreatScientist",
        "greatPeopleRateChange": 1,
        "nukeImmune": true,
        "cost": -1,
        "conquestProb": 100,
        "asset": 8,
        "obsoleteSafeCommerceChanges": {
            "culture": 2
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "flavors": {
            "Gold": 10
        }
    },
    {
        "key": "CreativeConstructions",
        "name": "Creative Constructions",
        "buildingClass": "CreativeConstructions",
        "foundsCorporation": "CreativeConstructions",
        "globalCorporationCommerce": "CreativeConstructions",
        "prereqTech": "Combustion",
        "techTypes": [
            "Corporation"
        ],
        "greatPeopleUnitClass": "GreatEngineer",
        "greatPeopleRateChange": 1,
        "nukeImmune": true,
        "cost": -1,
        "conquestProb": 100,
        "asset": 8,
        "obsoleteSafeCommerceChanges": {
            "culture": 2
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "flavors": {
            "Gold": 10
        }
    },
    {
        "key": "MiningInc",
        "name": "Mining Inc",
        "buildingClass": "MiningInc",
        "foundsCorporation": "MiningInc",
        "globalCorporationCommerce": "MiningInc",
        "prereqTech": "Railroad",
        "techTypes": [
            "Corporation"
        ],
        "greatPeopleUnitClass": "GreatEngineer",
        "greatPeopleRateChange": 1,
        "nukeImmune": true,
        "cost": -1,
        "conquestProb": 100,
        "asset": 8,
        "obsoleteSafeCommerceChanges": {
            "culture": 2
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "flavors": {
            "Gold": 10
        }
    },
    {
        "key": "AluminumCo",
        "name": "Aluminum Co",
        "buildingClass": "AluminumCo",
        "foundsCorporation": "AluminumCo",
        "globalCorporationCommerce": "AluminumCo",
        "prereqTech": "Rocketry",
        "techTypes": [
            "Corporation"
        ],
        "greatPeopleUnitClass": "GreatScientist",
        "greatPeopleRateChange": 1,
        "nukeImmune": true,
        "cost": -1,
        "conquestProb": 100,
        "asset": 8,
        "obsoleteSafeCommerceChanges": {
            "culture": 2
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "flavors": {
            "Gold": 10
        }
    },
    {
        "key": "CivilizedJewelersInc",
        "name": "Civilized Jewelers Inc",
        "buildingClass": "CivilizedJewelersInc",
        "foundsCorporation": "CivilizedJewelersInc",
        "globalCorporationCommerce": "CivilizedJewelersInc",
        "prereqTech": "MassMedia",
        "techTypes": [
            "Corporation"
        ],
        "greatPeopleUnitClass": "GreatArtist",
        "greatPeopleRateChange": 1,
        "nukeImmune": true,
        "cost": -1,
        "conquestProb": 100,
        "asset": 8,
        "obsoleteSafeCommerceChanges": {
            "culture": 2
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        },
        "flavors": {
            "Gold": 10
        }
    },
    {
        "key": "TheApostolicPalace",
        "name": "The Apostolic Palace",
        "buildingClass": "TheApostolicPalace",
        "stateReligion": true,
        "victoryPrereq": "Diplomatic",
        "maxStartEra": "Industrial",
        "obsoleteTech": "MassMedia",
        "prereqTech": "Theology",
        "greatPeopleUnitClass": "GreatProphet",
        "greatPeopleRateChange": 2,
        "teamShare": true,
        "diploVoteType": "Pope",
        "forceTeamVoteEligible": true,
        "nukeImmune": true,
        "cost": 400,
        "hurryCostModifier": 300,
        "conquestProb": 100,
        "teamsPrereq": 3,
        "asset": 15,
        "obsoleteSafeCommerceChanges": {
            "culture": 4
        },
        "commerceChangeDoubleTimes": {
            "culture": 1000
        },
        "commerceChangeOriginalOwners": {
            "culture": 1
        }
    }
];
exports.default = exports.buildings;
//# sourceMappingURL=buildings.js.map