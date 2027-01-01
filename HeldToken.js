"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.heldTokens = exports.HeldTokenRegistry = exports.HeldToken = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/**
 * Someone or something there is only one of, kept in a city, that whoever has the city holds: an emperor, a relic, a
 *  seal. What it is worth is for the game to say.
 */
class HeldToken extends DataObject_1.default {
    constructor(token, city, turn) {
        super();
        this._moved = null;
        this._token = token;
        this._city = city;
        this._player = city.player();
        this._since = turn;
        this.addKey('token', 'city', 'player', 'since');
    }
    /** A name for code, which a UI looks the real one up by: `emperor`. */
    token() {
        return this._token;
    }
    /** Where it is kept: `null` once it is lost, as when the last city it could be kept in is destroyed. */
    city() {
        return this._city;
    }
    /** Who holds it. */
    player() {
        return this._player;
    }
    /** The turn they came to hold it. */
    since() {
        return this._since;
    }
    /** The turn it was last moved by its holder, if they have. */
    moved() {
        return this._moved;
    }
    /** Keeps it in `city`, and with `player`: a new holder holds it from `turn`. */
    keep(city, player, turn) {
        if (player !== this._player) {
            this._since = turn;
            this._moved = null;
        }
        this._city = city;
        this._player = player;
    }
    setMoved(turn) {
        this._moved = turn;
    }
}
exports.HeldToken = HeldToken;
/** A game has one or two, so nothing is indexed. */
class HeldTokenRegistry extends EntityRegistry_1.default {
    constructor() {
        super(HeldToken);
    }
    named(token) {
        var _a;
        return (_a = this.entries().find((held) => held.token() === token)) !== null && _a !== void 0 ? _a : null;
    }
    getByCity(city) {
        return this.entries().filter((held) => held.city() === city);
    }
    getByPlayer(player) {
        return this.entries().filter((held) => held.player() === player);
    }
}
exports.HeldTokenRegistry = HeldTokenRegistry;
/** What is held in the game, and by whom, saved with it. */
exports.heldTokens = (0, Extension_1.defineExtension)('base-held-token:tokens', {
    create: () => new HeldTokenRegistry(),
    disposition: 'state',
});
exports.default = HeldToken;
//# sourceMappingURL=HeldToken.js.map