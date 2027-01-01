import Captured from '@civ-clone/core-city/Rules/Captured';
import { CityAttackers } from './CityAttackers';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Destroyed from '@civ-clone/core-city/Rules/Destroyed';
import Effect from '@civ-clone/core-rule/Effect';
import High from '@civ-clone/core-rule/Priorities/High';
import { HeldTokens } from './heldTokens';
import { MoveHeldToken } from './PlayerActions';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import PlayerActionRule from '@civ-clone/core-player/Rules/Action';
import Player from '@civ-clone/core-player/Player';
import Rule from '@civ-clone/core-rule/Rule';
import Transferred from '@civ-clone/core-city/Rules/Transferred';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';

/** The ids of the rules `heldTokenRules` makes. */
export const heldTokenRuleIds = (id: string) => ({
  action: `${id}:player/action/held-token`,
  battle: `${id}:unit/defeated/held-token-city`,
  battleOver: `${id}:unit/defeated/held-token-city-over`,
  captured: `${id}:city/captured/held-token`,
  destroyed: `${id}:city/destroyed/held-token`,
  transferred: `${id}:city/transferred/held-token`,
  turn: `${id}:player/turn-start/held-token`,
});

/** The rules that pass what is held on with the city it is in. */
export const heldTokenRules = (tokens: HeldTokens, id: string): Rule[] => {
  const ids = heldTokenRuleIds(id),
    attackers = new CityAttackers(tokens.cities());

  return [
    // First, as a small city may be destroyed by being captured, and whoever captured it has it by then.
    new Captured(
      ids.captured,
      new High(),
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
        tokens.rescue(city, by ?? attackers.of(city))
      )
    ),
    ...attackers.rules(ids.battle, ids.battleOver),
    // What a person may do: a computer player's is moved as its turn starts.
    new PlayerActionRule(
      ids.action,
      new Criterion(
        (player: Player): boolean =>
          tokens.options.automatic?.(player) !== true &&
          tokens
            .registry()
            .getByPlayer(player)
            .some((held) =>
              tokens
                .cities()
                .getByPlayer(player)
                .some((city) => tokens.canMove(held, city))
            )
      ),
      new Effect((player: Player): PlayerAction[] => [
        new MoveHeldToken(player),
      ])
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
