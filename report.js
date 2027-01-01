"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.heldTokenReport = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
/** What `player` is told of everything that is held in the game: where it is, and who has it, is known to all. */
const heldTokenReport = (tokens, player) => tokens
    .registry()
    .entries()
    .map((held) => {
    const city = held.city(), holder = held.player(), isOwn = holder === player;
    return {
        token: held.token(),
        holder: holder === null
            ? null
            : (0, DataObject_1.typeNameOf)(holder.civilization().sourceClass()),
        isOwn,
        turns: holder === null ? 0 : tokens.heldFor(held.token(), holder),
        city: city === null
            ? null
            : {
                id: city.id(),
                name: city.name(),
                x: city.tile().x(),
                y: city.tile().y(),
            },
        cities: isOwn
            ? tokens
                .cities()
                .getByPlayer(player)
                .filter((other) => other !== city && !other.destroyed())
                .map((other) => ({ id: other.id(), name: other.name() }))
            : [],
        movesIn: isOwn ? tokens.movesIn(held) : 0,
    };
});
exports.heldTokenReport = heldTokenReport;
exports.default = exports.heldTokenReport;
//# sourceMappingURL=report.js.map