"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MoveHeldToken = void 0;
const PlayerAction_1 = require("@civ-clone/core-player/PlayerAction");
/**
 * A player can move something they hold to another of their cities (`HeldTokens#move`): what, and where, whoever takes it
 *  says. Not mandatory, so nobody is held up by it. A computer player's is moved as its turn starts.
 */
class MoveHeldToken extends PlayerAction_1.default {
    constructor(player) {
        super(player, null);
    }
}
exports.MoveHeldToken = MoveHeldToken;
exports.default = MoveHeldToken;
//# sourceMappingURL=PlayerActions.js.map