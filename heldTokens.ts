import { HeldToken, HeldTokenRegistry, heldTokens } from './HeldToken';
import City from '@civ-clone/core-city/City';
import CityRegistry from '@civ-clone/core-city/CityRegistry';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';

export type HeldTokenOptions = {
  /** How many turns its holder must leave between moving it and moving it again: 5, if not given. */
  moveEvery?: number;
  /** Where a computer player would keep what it holds, or `null` to leave it. Without it, they never move one. */
  keepsIn?: (player: Player) => City | null;
  /** Which players decide for themselves: computer players. Nobody, if not given. */
  automatic?: (player: Player) => boolean;
};

/**
 * What is held in a game, and what can be done with it. Made once for a game, and given to `heldTokenRules`.
 *
 * What happens is told on the game's engine, for a UI: `held-token:taken` (the token, and who held it before),
 *  `held-token:moved` and `held-token:lost`.
 */
export class HeldTokens {
  readonly options: HeldTokenOptions;
  private _game: Game;

  constructor(game: Game, options: HeldTokenOptions = {}) {
    this._game = game;
    this.options = options;
  }

  cities(): CityRegistry {
    return this._game.cities;
  }

  registry(): HeldTokenRegistry {
    return this._game.extension(heldTokens);
  }

  /** Puts one in the game, in `city`. Refused if it is there already, unless it was lost. */
  add(token: string, city: City): HeldToken {
    const before = this.registry().named(token);

    if (before !== null && before.city() !== null) {
      throw new TypeError(`'${token}' is held in the game already.`);
    }

    if (before !== null) {
      this.registry().unregister(before);
    }

    const held = new HeldToken(token, city, this._game.turn.value());

    this.registry().register(held);

    return held;
  }

  holderOf(token: string): Player | null {
    return this.registry().named(token)?.player() ?? null;
  }

  /** For how many turns `player` has held it: 0 if they don't. */
  heldFor(token: string, player: Player): number {
    const held = this.registry().named(token);

    return held?.player() === player
      ? this._game.turn.value() - held.since()
      : 0;
  }

  /** Whether its holder may move it to `city`: another of their own, and not too soon after the last time. */
  canMove(held: HeldToken, city: City): boolean {
    return (
      held.player() !== null &&
      city.player() === held.player() &&
      !city.destroyed() &&
      city !== held.city() &&
      this.movesIn(held) === 0
    );
  }

  /** In how many turns its holder may move it: 0 is now. */
  movesIn(held: HeldToken): number {
    const moved = held.moved();

    return moved === null
      ? 0
      : Math.max(
          0,
          moved + (this.options.moveEvery ?? 5) - this._game.turn.value()
        );
  }

  move(held: HeldToken, city: City): boolean {
    if (!this.canMove(held, city)) {
      return false;
    }

    held.keep(city, held.player(), this._game.turn.value());
    held.setMoved(this._game.turn.value());
    this._game.engine.emit('held-token:moved', held);

    return true;
  }

  /** `city` has changed hands: what was in it is now whoever has it. */
  follow(city: City, player: Player): void {
    this.registry()
      .getByCity(city)
      .forEach((held): void => this._give(held, city, player));
  }

  /**
   * `city` is destroyed: what was in it goes to the nearest city of whoever destroyed it, or of whoever held it, or of
   *  anyone. With no city left anywhere, it is lost.
   */
  rescue(city: City, by: Player | null): void {
    this.registry()
      .getByCity(city)
      .forEach((held): void => {
        const nearest = (player: Player | null): City | undefined =>
            this._game.cities
              .entries()
              .filter(
                (other) =>
                  other !== city &&
                  !other.destroyed() &&
                  (player === null || other.player() === player)
              )
              .sort(
                (a, b): number =>
                  a.tile().distanceFrom(city.tile()) -
                  b.tile().distanceFrom(city.tile())
              )[0],
          to =
            (by !== null ? nearest(by) : undefined) ??
            (held.player() !== null ? nearest(held.player()) : undefined) ??
            nearest(null);

        if (to !== undefined) {
          this._give(held, to, to.player());

          return;
        }

        held.keep(null, null, this._game.turn.value());
        this._game.engine.emit('held-token:lost', held);
      });
  }

  /** A computer player keeps what it holds where it would rather have it. */
  manage(player: Player): void {
    const held = this.registry().getByPlayer(player);

    if (held.length === 0) {
      return;
    }

    const city = this.options.keepsIn?.(player) ?? null;

    if (city !== null) {
      held.forEach((one): void => void this.move(one, city));
    }
  }

  private _give(held: HeldToken, city: City, player: Player): void {
    const before = held.player(),
      from = held.city();

    held.keep(city, player, this._game.turn.value());

    if (before !== player) {
      this._game.engine.emit('held-token:taken', held, before);
    } else if (from !== city) {
      this._game.engine.emit('held-token:moved', held);
    }
  }
}

export default HeldTokens;
