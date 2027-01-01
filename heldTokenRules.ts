import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Destroyed from '@civ-clone/core-city/Rules/Destroyed';
import Effect from '@civ-clone/core-rule/Effect';
import { HeldTokens } from './heldTokens';
import Player from '@civ-clone/core-player/Player';
import Rule from '@civ-clone/core-rule/Rule';
import Transferred from '@civ-clone/core-city/Rules/Transferred';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';

/** The ids of the rules `heldTokenRules` makes. */
export const heldTokenRuleIds = (id: string) => ({
  captured: `${id}:city/captured/held-token`,
  destroyed: `${id}:city/destroyed/held-token`,
  transferred: `${id}:city/transferred/held-token`,
  turn: `${id}:player/turn-start/held-token`,
});

/** The rules that pass what is held on with the city it is in. */
export const heldTokenRules = (tokens: HeldTokens, id: string): Rule[] => {
  const ids = heldTokenRuleIds(id);

  return [
    new Captured(
      ids.captured,
      new Effect((city: City, by: Player): void => tokens.follow(city, by))
    ),
    new Transferred(
      ids.transferred,
      new Effect((city: City, player: Player): void =>
        tokens.follow(city, player)
      )
    ),
    new Destroyed(
      ids.destroyed,
      new Effect((city: City, by: Player | null): void =>
        tokens.rescue(city, by)
      )
    ),
    new TurnStart(
      ids.turn,
      new Criterion(
        (player: Player): boolean => tokens.options.automatic?.(player) === true
      ),
      new Effect((player: Player): void => tokens.manage(player))
    ),
  ] as Rule[];
};

export default heldTokenRules;
