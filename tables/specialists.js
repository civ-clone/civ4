"use strict";
// Made by tools/make-tables.py from Beyond the Sword 3.19: change that, not this.
Object.defineProperty(exports, "__esModule", { value: true });
exports.specialists = void 0;
exports.specialists = [
    {
        "key": "Citizen",
        "name": "Citizen",
        "visible": true,
        "yields": {
            "production": 1
        }
    },
    {
        "key": "Priest",
        "name": "Priest",
        "visible": true,
        "greatPeopleUnitClass": "GreatProphet",
        "greatPeopleRateChange": 3,
        "yields": {
            "production": 1
        },
        "commerces": {
            "gold": 1
        }
    },
    {
        "key": "Artist",
        "name": "Artist",
        "visible": true,
        "greatPeopleUnitClass": "GreatArtist",
        "greatPeopleRateChange": 3,
        "commerces": {
            "research": 1,
            "culture": 4
        }
    },
    {
        "key": "Scientist",
        "name": "Scientist",
        "visible": true,
        "greatPeopleUnitClass": "GreatScientist",
        "greatPeopleRateChange": 3,
        "commerces": {
            "research": 3
        }
    },
    {
        "key": "Merchant",
        "name": "Merchant",
        "visible": true,
        "greatPeopleUnitClass": "Merchant",
        "greatPeopleRateChange": 3,
        "commerces": {
            "gold": 3
        }
    },
    {
        "key": "Engineer",
        "name": "Engineer",
        "visible": true,
        "greatPeopleUnitClass": "GreatEngineer",
        "greatPeopleRateChange": 3,
        "yields": {
            "production": 2
        }
    },
    {
        "key": "Spy",
        "name": "Spy",
        "visible": true,
        "greatPeopleUnitClass": "GreatSpy",
        "greatPeopleRateChange": 3,
        "commerces": {
            "research": 1,
            "espionage": 4
        }
    },
    {
        "key": "GreatProphet",
        "name": "Great Prophet",
        "yields": {
            "production": 2
        },
        "commerces": {
            "gold": 5
        }
    },
    {
        "key": "GreatArtist",
        "name": "Great Artist",
        "commerces": {
            "gold": 3,
            "culture": 12
        }
    },
    {
        "key": "GreatScientist",
        "name": "Great Scientist",
        "yields": {
            "production": 1
        },
        "commerces": {
            "research": 6
        }
    },
    {
        "key": "GreatMerchant",
        "name": "Great Merchant",
        "yields": {
            "food": 1
        },
        "commerces": {
            "gold": 6
        }
    },
    {
        "key": "GreatEngineer",
        "name": "Great Engineer",
        "yields": {
            "production": 3
        },
        "commerces": {
            "research": 3
        }
    },
    {
        "key": "GreatMilitaryInstructor",
        "name": "Great Military Instructor",
        "experience": 2
    },
    {
        "key": "GreatSpy",
        "name": "Great Spy",
        "commerces": {
            "research": 3,
            "espionage": 12
        }
    }
];
exports.default = exports.specialists;
//# sourceMappingURL=specialists.js.map