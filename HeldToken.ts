import City from '@civ-clone/core-city/City';
import DataObject from '@civ-clone/core-data-object/DataObject';
import EntityRegistry from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
import { defineExtension } from '@civ-clone/core-game/Extension';

/**
 * Someone or something there is only one of, kept in a city, that whoever has the city holds: an emperor, a relic, a
 *  seal. What it is worth is for the game to say.
 */
export class HeldToken extends DataObject {
  private _token: string;
  private _city: City | null;
  private _player: Player | null;
  private _since: number;
  private _moved: number | null = null;

  constructor(token: string, city: City, turn: number) {
    super();

    this._token = token;
    this._city = city;
    this._player = city.player();
    this._since = turn;

    this.addKey('token', 'city', 'player', 'since');
  }

  /** A name for code, which a UI looks the real one up by: `emperor`. */
  token(): string {
    return this._token;
  }

  /** Where it is kept: `null` once it is lost, as when the last city it could be kept in is destroyed. */
  city(): City | null {
    return this._city;
  }

  /** Who holds it. */
  player(): Player | null {
    return this._player;
  }

  /** The turn they came to hold it. */
  since(): number {
    return this._since;
  }

  /** The turn it was last moved by its holder, if they have. */
  moved(): number | null {
    return this._moved;
  }

  /** Keeps it in `city`, and with `player`: a new holder holds it from `turn`. */
  keep(city: City | null, player: Player | null, turn: number): void {
    if (player !== this._player) {
      this._since = turn;
      this._moved = null;
    }

    this._city = city;
    this._player = player;
  }

  setMoved(turn: number): void {
    this._moved = turn;
  }
}

/** A game has one or two, so nothing is indexed. */
export class HeldTokenRegistry extends EntityRegistry<HeldToken> {
  constructor() {
    super(HeldToken);
  }

  named(token: string): HeldToken | null {
    return this.entries().find((held) => held.token() === token) ?? null;
  }

  getByCity(city: City): HeldToken[] {
    return this.entries().filter((held) => held.city() === city);
  }

  getByPlayer(player: Player): HeldToken[] {
    return this.entries().filter((held) => held.player() === player);
  }
}

/** What is held in the game, and by whom, saved with it. */
export const heldTokens = defineExtension('base-held-token:tokens', {
  create: () => new HeldTokenRegistry(),
  disposition: 'state',
});

export default HeldToken;
