import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';

/**
 * A player can move something they hold to another of their cities (`HeldTokens#move`): what, and where, whoever takes it
 *  says. Not mandatory, so nobody is held up by it. A computer player's is moved as its turn starts.
 */
export class MoveHeldToken extends PlayerAction<null> {
  constructor(player: Player) {
    super(player, null);
  }
}

export default MoveHeldToken;
