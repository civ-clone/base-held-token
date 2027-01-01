# base-held-token

One of a kind, for [civ-clone](https://github.com/civ-clone): an emperor, a relic or a seal that is kept in a city, and
that whoever takes the city holds. For scenarios first (civ-clone/web-renderer#2545), but nothing here is about one
period. Importing it registers nothing.

## Using it

```ts
const tokens = new HeldTokens(game, {
  automatic: (player) => isComputer(player),
  keepsIn: (player) => capitalOf(player),
});

game.classes.register(HeldToken);
game.rules.register(...heldTokenRules(tokens, 'three-kingdoms'));

tokens.add('emperor', xuchang);
```

**What it is worth is for the game to say**, in rules of its own that ask `holderOf('emperor')`, or `heldFor`, which is
for how many turns someone has held it without a break.

## How it works

- **It goes with its city**, taken or given.
- **When its city is destroyed** it goes to the nearest city of whoever destroyed it, by capturing it or by beating its
  last defender, or else of whoever held it, or else
  of anyone. A city that is captured and destroyed by it was its captor's by then. It is lost only when there is no city left.
- **Its holder may move it** to another city of theirs, every 5 turns (`moveEvery`).
- **A computer player** moves it to the city `keepsIn` names.

## For a UI

**What a person may do** is one player action, `MoveHeldToken`, offered while there is something they could move (`move`, which doesn't ask
who is giving the order: whoever takes it checks that the player holds it).
**What they are told** is `heldTokenReport(tokens, player)`: what is held, where and by whom, and, to its holder, where it
could go and when. It is plain data.

The engine emits `held-token:taken` (the token, and who held it before), `held-token:moved` and
`held-token:lost`. `token()` gives the id to look a name up by.

## Building and testing

```bash
pnpm install --ignore-scripts
npm run build
npm test
```

The compiled `.js`, `.d.ts` and `.js.map` files are committed beside each `.ts`.
