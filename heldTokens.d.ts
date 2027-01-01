import { HeldToken, HeldTokenRegistry } from './HeldToken';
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
export declare class HeldTokens {
  readonly options: HeldTokenOptions;
  private _game;
  constructor(game: Game, options?: HeldTokenOptions);
  cities(): CityRegistry;
  registry(): HeldTokenRegistry;
  /** Puts one in the game, in `city`. Refused if it is there already, unless it was lost. */
  add(token: string, city: City): HeldToken;
  holderOf(token: string): Player | null;
  /** For how many turns `player` has held it: 0 if they don't. */
  heldFor(token: string, player: Player): number;
  /** Whether its holder may move it to `city`: another of their own, and not too soon after the last time. */
  canMove(held: HeldToken, city: City): boolean;
  /** In how many turns its holder may move it: 0 is now. */
  movesIn(held: HeldToken): number;
  move(held: HeldToken, city: City): boolean;
  /** `city` has changed hands: what was in it is now whoever has it. */
  follow(city: City, player: Player): void;
  /**
   * `city` is destroyed: what was in it goes to the nearest city of whoever destroyed it, or of whoever held it, or of
   *  anyone. With no city left anywhere, it is lost.
   */
  rescue(city: City, by: Player | null): void;
  /** A computer player keeps what it holds where it would rather have it. */
  manage(player: Player): void;
  private _give;
}
export default HeldTokens;
