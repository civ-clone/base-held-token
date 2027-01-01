import { HeldTokens } from './heldTokens';
import Rule from '@civ-clone/core-rule/Rule';
/** The ids of the rules `heldTokenRules` makes. */
export declare const heldTokenRuleIds: (id: string) => {
  action: string;
  battle: string;
  battleOver: string;
  captured: string;
  destroyed: string;
  transferred: string;
  turn: string;
};
/** The rules that pass what is held on with the city it is in. */
export declare const heldTokenRules: (tokens: HeldTokens, id: string) => Rule[];
export default heldTokenRules;
