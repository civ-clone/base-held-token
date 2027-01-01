"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.HeldTokens = void 0;
const HeldToken_1 = require("./HeldToken");
/**
 * What is held in a game, and what can be done with it. Made once for a game, and given to `heldTokenRules`.
 *
 * What happens is told on the game's engine, for a UI: `held-token:taken` (the token, and who held it before),
 *  `held-token:moved` and `held-token:lost`.
 */
class HeldTokens {
    constructor(game, options = {}) {
        this._game = game;
        this.options = options;
    }
    cities() {
        return this._game.cities;
    }
    registry() {
        return this._game.extension(HeldToken_1.heldTokens);
    }
    /** Puts one in the game, in `city`. Refused if it is there already, unless it was lost. */
    add(token, city) {
        const before = this.registry().named(token);
        if (before !== null && before.city() !== null) {
            throw new TypeError(`'${token}' is held in the game already.`);
        }
        if (before !== null) {
            this.registry().unregister(before);
        }
        const held = new HeldToken_1.HeldToken(token, city, this._game.turn.value());
        this.registry().register(held);
        return held;
    }
    holderOf(token) {
        var _a, _b;
        return (_b = (_a = this.registry().named(token)) === null || _a === void 0 ? void 0 : _a.player()) !== null && _b !== void 0 ? _b : null;
    }
    /** For how many turns `player` has held it: 0 if they don't. */
    heldFor(token, player) {
        const held = this.registry().named(token);
        return (held === null || held === void 0 ? void 0 : held.player()) === player
            ? this._game.turn.value() - held.since()
            : 0;
    }
    /** Whether its holder may move it to `city`: another of their own, and not too soon after the last time. */
    canMove(held, city) {
        return (held.player() !== null &&
            city.player() === held.player() &&
            !city.destroyed() &&
            city !== held.city() &&
            this.movesIn(held) === 0);
    }
    /** In how many turns its holder may move it: 0 is now. */
    movesIn(held) {
        var _a;
        const moved = held.moved();
        return moved === null
            ? 0
            : Math.max(0, moved + ((_a = this.options.moveEvery) !== null && _a !== void 0 ? _a : 5) - this._game.turn.value());
    }
    move(held, city) {
        if (!this.canMove(held, city)) {
            return false;
        }
        held.keep(city, held.player(), this._game.turn.value());
        held.setMoved(this._game.turn.value());
        this._game.engine.emit('held-token:moved', held);
        return true;
    }
    /** `city` has changed hands: what was in it is now whoever has it. */
    follow(city, player) {
        this.registry()
            .getByCity(city)
            .forEach((held) => this._give(held, city, player));
    }
    /**
     * `city` is destroyed: what was in it goes to the nearest city of whoever destroyed it, or of whoever held it, or of
     *  anyone. With no city left anywhere, it is lost.
     */
    rescue(city, by) {
        this.registry()
            .getByCity(city)
            .forEach((held) => {
            var _a, _b;
            const nearest = (player) => this._game.cities
                .entries()
                .filter((other) => other !== city &&
                !other.destroyed() &&
                (player === null || other.player() === player))
                .sort((a, b) => a.tile().distanceFrom(city.tile()) -
                b.tile().distanceFrom(city.tile()))[0], to = (_b = (_a = (by !== null ? nearest(by) : undefined)) !== null && _a !== void 0 ? _a : (held.player() !== null ? nearest(held.player()) : undefined)) !== null && _b !== void 0 ? _b : nearest(null);
            if (to !== undefined) {
                this._give(held, to, to.player());
                return;
            }
            held.keep(null, null, this._game.turn.value());
            this._game.engine.emit('held-token:lost', held);
        });
    }
    /** A computer player keeps what it holds where it would rather have it. */
    manage(player) {
        var _a, _b, _c;
        const held = this.registry().getByPlayer(player);
        if (held.length === 0) {
            return;
        }
        const city = (_c = (_b = (_a = this.options).keepsIn) === null || _b === void 0 ? void 0 : _b.call(_a, player)) !== null && _c !== void 0 ? _c : null;
        if (city !== null) {
            held.forEach((one) => void this.move(one, city));
        }
    }
    _give(held, city, player) {
        const before = held.player(), from = held.city();
        held.keep(city, player, this._game.turn.value());
        if (before !== player) {
            this._game.engine.emit('held-token:taken', held, before);
        }
        else if (from !== city) {
            this._game.engine.emit('held-token:moved', held);
        }
    }
}
exports.HeldTokens = HeldTokens;
exports.default = HeldTokens;
//# sourceMappingURL=heldTokens.js.map