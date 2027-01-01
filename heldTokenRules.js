"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.heldTokenRules = exports.heldTokenRuleIds = void 0;
const Captured_1 = require("@civ-clone/core-city/Rules/Captured");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Destroyed_1 = require("@civ-clone/core-city/Rules/Destroyed");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Transferred_1 = require("@civ-clone/core-city/Rules/Transferred");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
/** The ids of the rules `heldTokenRules` makes. */
const heldTokenRuleIds = (id) => ({
    captured: `${id}:city/captured/held-token`,
    destroyed: `${id}:city/destroyed/held-token`,
    transferred: `${id}:city/transferred/held-token`,
    turn: `${id}:player/turn-start/held-token`,
});
exports.heldTokenRuleIds = heldTokenRuleIds;
/** The rules that pass what is held on with the city it is in. */
const heldTokenRules = (tokens, id) => {
    const ids = (0, exports.heldTokenRuleIds)(id);
    return [
        new Captured_1.default(ids.captured, new Effect_1.default((city, by) => tokens.follow(city, by))),
        new Transferred_1.default(ids.transferred, new Effect_1.default((city, player) => tokens.follow(city, player))),
        new Destroyed_1.default(ids.destroyed, new Effect_1.default((city, by) => tokens.rescue(city, by))),
        new TurnStart_1.default(ids.turn, new Criterion_1.default((player) => { var _a, _b; return ((_b = (_a = tokens.options).automatic) === null || _b === void 0 ? void 0 : _b.call(_a, player)) === true; }), new Effect_1.default((player) => tokens.manage(player))),
    ];
};
exports.heldTokenRules = heldTokenRules;
exports.default = exports.heldTokenRules;
//# sourceMappingURL=heldTokenRules.js.map