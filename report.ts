import HeldToken from './HeldToken';
import HeldTokens from './heldTokens';
import Player from '@civ-clone/core-player/Player';
import { typeNameOf } from '@civ-clone/core-data-object/DataObject';

/** What a player is told of something held: plain data, for a page to word. */
export type ReportedToken = {
  /** What it is, for a page to look the name up by. */
  token: string;
  /** Who holds it, by civilization, whether that is the player, and for how many turns they have. */
  holder: string | null;
  isOwn: boolean;
  turns: number;
  /** The city it is in, or `null` once it is lost. */
  city: { id: string; name: string; x: number; y: number } | null;
  /** The cities its holder could move it to, and in how many turns they may, 0 being now: told to them alone. */
  cities: { id: string; name: string }[];
  movesIn: number;
};

/** What `player` is told of everything that is held in the game: where it is, and who has it, is known to all. */
export const heldTokenReport = (
  tokens: HeldTokens,
  player: Player
): ReportedToken[] =>
  tokens
    .registry()
    .entries()
    .map((held: HeldToken): ReportedToken => {
      const city = held.city(),
        holder = held.player(),
        isOwn = holder === player;

      return {
        token: held.token(),
        holder:
          holder === null
            ? null
            : typeNameOf(holder.civilization().sourceClass()),
        isOwn,
        turns: holder === null ? 0 : tokens.heldFor(held.token(), holder),
        city:
          city === null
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

export default heldTokenReport;
