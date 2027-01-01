"use strict";
// Made by tools/make-tables.py from Beyond the Sword 3.19: change that, not this.
Object.defineProperty(exports, "__esModule", { value: true });
exports.projects = void 0;
exports.projects = [
    {
        "key": "TheManhattanProject",
        "name": "The Manhattan Project",
        "techPrereq": "Fission",
        "maxGlobalInstances": 1,
        "cost": 1500,
        "everyoneSpecialBuilding": "BombShelter",
        "allowsNukes": true,
        "bonusProductionModifiers": {
            "Uranium": 100
        }
    },
    {
        "key": "TheInternet",
        "name": "The Internet",
        "techPrereq": "Computers",
        "maxGlobalInstances": 1,
        "cost": 2000,
        "techShare": 2,
        "bonusProductionModifiers": {
            "Copper": 100
        }
    },
    {
        "key": "SDI",
        "name": "SDI",
        "techPrereq": "Laser",
        "anyonePrereqProject": "TheManhattanProject",
        "maxTeamInstances": 1,
        "cost": 1000,
        "nukeInterception": 75,
        "bonusProductionModifiers": {
            "Aluminum": 100
        }
    },
    {
        "key": "ApolloProgram",
        "name": "Apollo Program",
        "victoryPrereq": "SpaceRace",
        "techPrereq": "Rocketry",
        "maxTeamInstances": 1,
        "cost": 1600,
        "bonusProductionModifiers": {
            "Aluminum": 100
        }
    },
    {
        "key": "SSCockpit",
        "name": "SS Cockpit",
        "victoryPrereq": "SpaceRace",
        "techPrereq": "FiberOptics",
        "maxTeamInstances": 1,
        "cost": 1000,
        "spaceship": true,
        "prereqProjects": {
            "ApolloProgram": 1
        },
        "victoryThresholds": {
            "SpaceRace": 1
        },
        "bonusProductionModifiers": {
            "Copper": 100
        }
    },
    {
        "key": "SSLifeSupport",
        "name": "SS Life Support",
        "victoryPrereq": "SpaceRace",
        "techPrereq": "Ecology",
        "maxTeamInstances": 1,
        "cost": 1000,
        "spaceship": true,
        "prereqProjects": {
            "ApolloProgram": 1
        },
        "victoryThresholds": {
            "SpaceRace": 1
        },
        "bonusProductionModifiers": {
            "Copper": 100
        }
    },
    {
        "key": "SSStasisChamber",
        "name": "SS Stasis Chamber",
        "victoryPrereq": "SpaceRace",
        "techPrereq": "Genetics",
        "maxTeamInstances": 1,
        "cost": 1200,
        "spaceship": true,
        "prereqProjects": {
            "ApolloProgram": 1
        },
        "victoryThresholds": {
            "SpaceRace": 1
        }
    },
    {
        "key": "SSDockingBay",
        "name": "SS Docking Bay",
        "victoryPrereq": "SpaceRace",
        "techPrereq": "Satellites",
        "maxTeamInstances": 1,
        "cost": 2000,
        "spaceship": true,
        "prereqProjects": {
            "ApolloProgram": 1
        },
        "victoryThresholds": {
            "SpaceRace": 1
        },
        "bonusProductionModifiers": {
            "Aluminum": 100
        }
    },
    {
        "key": "SSEngine",
        "name": "SS Engine",
        "victoryPrereq": "SpaceRace",
        "techPrereq": "Fusion",
        "maxTeamInstances": 2,
        "cost": 1600,
        "spaceship": true,
        "prereqProjects": {
            "ApolloProgram": 1
        },
        "victoryThresholds": {
            "SpaceRace": 2
        },
        "victoryMinThresholds": {
            "SpaceRace": 1
        },
        "victoryDelayPercent": 50
    },
    {
        "key": "SSCasing",
        "name": "SS Casing",
        "victoryPrereq": "SpaceRace",
        "techPrereq": "Composites",
        "maxTeamInstances": 5,
        "cost": 1200,
        "spaceship": true,
        "prereqProjects": {
            "ApolloProgram": 1
        },
        "victoryThresholds": {
            "SpaceRace": 5
        },
        "victoryMinThresholds": {
            "SpaceRace": 1
        },
        "successRate": 20,
        "bonusProductionModifiers": {
            "Aluminum": 100
        }
    },
    {
        "key": "SSThrusters",
        "name": "SS Thrusters",
        "victoryPrereq": "SpaceRace",
        "techPrereq": "Superconductors",
        "maxTeamInstances": 5,
        "cost": 1200,
        "spaceship": true,
        "prereqProjects": {
            "ApolloProgram": 1
        },
        "victoryThresholds": {
            "SpaceRace": 5
        },
        "victoryMinThresholds": {
            "SpaceRace": 1
        },
        "victoryDelayPercent": 100,
        "bonusProductionModifiers": {
            "Aluminum": 100
        }
    }
];
exports.default = exports.projects;
//# sourceMappingURL=projects.js.map