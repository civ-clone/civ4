"use strict";
// Made by tools/make-tables.py from Beyond the Sword 3.19: change that, not this.
Object.defineProperty(exports, "__esModule", { value: true });
exports.espionage = void 0;
exports.espionage = [
    {
        "key": "SeeDemographics",
        "name": "See Demographics",
        "cost": 30,
        "isPassive": true,
        "seeDemographics": true
    },
    {
        "key": "CityVisibility",
        "name": "City Visibility",
        "cost": 120,
        "isPassive": true,
        "targetsCity": true,
        "visibilityLevel": 1
    },
    {
        "key": "InvestigateCity",
        "name": "Investigate City",
        "cost": 200,
        "isPassive": true,
        "targetsCity": true,
        "investigateCity": true
    },
    {
        "key": "SeeResearch",
        "name": "See Research",
        "cost": 75,
        "isPassive": true,
        "seeResearch": true
    },
    {
        "key": "NoActiveMissions",
        "name": "No Active Missions",
        "cost": -1,
        "isPassive": true,
        "noActiveMissions": true
    },
    {
        "key": "DestroyImprovement",
        "name": "Destroy Improvement",
        "cost": 75,
        "selectPlot": true,
        "destroyImprovement": true
    },
    {
        "key": "DestroyBuilding",
        "name": "Destroy Building",
        "isTwoPhases": true,
        "targetsCity": true,
        "difficultyMod": 10,
        "destroyBuildingCostFactor": 500
    },
    {
        "key": "DestroyProject",
        "name": "Destroy Project",
        "isTwoPhases": true,
        "targetsCity": true,
        "difficultyMod": 25,
        "destroyProjectCostFactor": 500
    },
    {
        "key": "DestroyProduction",
        "name": "Destroy Production",
        "targetsCity": true,
        "destroyProductionCostFactor": 500
    },
    {
        "key": "StealTreasury",
        "name": "Steal Treasury",
        "cost": 300,
        "targetsCity": true,
        "difficultyMod": 25,
        "stealTreasuryTypes": 100
    },
    {
        "key": "CityInsertCulture",
        "name": "City Insert Culture",
        "targetsCity": true,
        "cityInsertCultureAmountFactor": 5,
        "cityInsertCultureCostFactor": 300
    },
    {
        "key": "CityPoisonWater",
        "name": "City Poison Water",
        "cost": 120,
        "targetsCity": true,
        "difficultyMod": -50,
        "cityPoisonWaterCounter": 8
    },
    {
        "key": "CityUnhappiness",
        "name": "City Unhappiness",
        "cost": 120,
        "targetsCity": true,
        "difficultyMod": -50,
        "cityUnhappinessCounter": 8
    },
    {
        "key": "CityRevolt",
        "name": "City Revolt",
        "cost": 650,
        "targetsCity": true,
        "cityRevoltCounter": 1
    },
    {
        "key": "BuyTech",
        "name": "Buy Tech",
        "isTwoPhases": true,
        "targetsCity": true,
        "difficultyMod": 25,
        "buyTechCostFactor": 50
    },
    {
        "key": "SwitchCivic",
        "name": "Switch Civic",
        "isTwoPhases": true,
        "targetsCity": true,
        "difficultyMod": 50,
        "switchCivicCostFactor": 60000
    },
    {
        "key": "SwitchReligion",
        "name": "Switch Religion",
        "isTwoPhases": true,
        "targetsCity": true,
        "difficultyMod": 50,
        "switchReligionCostFactor": 60000
    },
    {
        "key": "Counterespionage",
        "name": "Counterespionage",
        "cost": 100,
        "targetsCity": true,
        "difficultyMod": -100,
        "counterespionageNumTurns": 10,
        "counterespionageMod": 200
    }
];
exports.default = exports.espionage;
//# sourceMappingURL=espionage.js.map