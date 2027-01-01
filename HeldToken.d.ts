import City from '@civ-clone/core-city/City';
import DataObject from '@civ-clone/core-data-object/DataObject';
import EntityRegistry from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
/**
 * Someone or something there is only one of, kept in a city, that whoever has the city holds: an emperor, a relic, a
 *  seal. What it is worth is for the game to say.
 */
export declare class HeldToken extends DataObject {
    private _token;
    private _city;
    private _player;
    private _since;
    private _moved;
    constructor(token: string, city: City, turn: number);
    /** A name for code, which a UI looks the real one up by: `emperor`. */
    token(): string;
    /** Where it is kept: `null` once it is lost, as when the last city it could be kept in is destroyed. */
    city(): City | null;
    /** Who holds it. */
    player(): Player | null;
    /** The turn they came to hold it. */
    since(): number;
    /** The turn it was last moved by its holder, if they have. */
    moved(): number | null;
    /** Keeps it in `city`, and with `player`: a new holder holds it from `turn`. */
    keep(city: City | null, player: Player | null, turn: number): void;
    setMoved(turn: number): void;
}
/** A game has one or two, so nothing is indexed. */
export declare class HeldTokenRegistry extends EntityRegistry<HeldToken> {
    constructor();
    named(token: string): HeldToken | null;
    getByCity(city: City): HeldToken[];
    getByPlayer(player: Player): HeldToken[];
}
/** What is held in the game, and by whom, saved with it. */
export declare const heldTokens: import("@civ-clone/core-game/Extension").Extension<HeldTokenRegistry>;
export default HeldToken;
