"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.heldTokenRules = exports.heldTokenRuleIds = void 0;
const Captured_1 = require("@civ-clone/core-city/Rules/Captured");
const CityAttackers_1 = require("./CityAttackers");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Destroyed_1 = require("@civ-clone/core-city/Rules/Destroyed");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const High_1 = require("@civ-clone/core-rule/Priorities/High");
const PlayerActions_1 = require("./PlayerActions");
const Action_1 = require("@civ-clone/core-player/Rules/Action");
const Transferred_1 = require("@civ-clone/core-city/Rules/Transferred");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
/** The ids of the rules `heldTokenRules` makes. */
const heldTokenRuleIds = (id) => ({
    action: `${id}:player/action/held-token`,
    battle: `${id}:unit/defeated/held-token-city`,
    battleOver: `${id}:unit/defeated/held-token-city-over`,
    captured: `${id}:city/captured/held-token`,
    destroyed: `${id}:city/destroyed/held-token`,
    transferred: `${id}:city/transferred/held-token`,
    turn: `${id}:player/turn-start/held-token`,
});
exports.heldTokenRuleIds = heldTokenRuleIds;
/** The rules that pass what is held on with the city it is in. */
const heldTokenRules = (tokens, id) => {
    const ids = (0, exports.heldTokenRuleIds)(id), attackers = new CityAttackers_1.CityAttackers(tokens.cities());
    return [
        // First, as a small city may be destroyed by being captured, and whoever captured it has it by then.
        new Captured_1.default(ids.captured, new High_1.default(), new Effect_1.default((city, by) => tokens.follow(city, by))),
        new Transferred_1.default(ids.transferred, new Effect_1.default((city, player) => tokens.follow(city, player))),
        new Destroyed_1.default(ids.destroyed, new Effect_1.default((city, by) => tokens.rescue(city, by !== null && by !== void 0 ? by : attackers.of(city)))),
        ...attackers.rules(ids.battle, ids.battleOver),
        // What a person may do: a computer player's is moved as its turn starts.
        new Action_1.default(ids.action, new Criterion_1.default((player) => {
            var _a, _b;
            return ((_b = (_a = tokens.options).automatic) === null || _b === void 0 ? void 0 : _b.call(_a, player)) !== true &&
                tokens
                    .registry()
                    .getByPlayer(player)
                    .some((held) => tokens
                    .cities()
                    .getByPlayer(player)
                    .some((city) => tokens.canMove(held, city)));
        }), new Effect_1.default((player) => [
            new PlayerActions_1.MoveHeldToken(player),
        ])),
        new TurnStart_1.default(ids.turn, new Criterion_1.default((player) => { var _a, _b; return ((_b = (_a = tokens.options).automatic) === null || _b === void 0 ? void 0 : _b.call(_a, player)) === true; }), new Effect_1.default((player) => tokens.manage(player))),
    ];
};
exports.heldTokenRules = heldTokenRules;
exports.default = exports.heldTokenRules;
//# sourceMappingURL=heldTokenRules.js.map