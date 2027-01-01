import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import UnitDefeated from '@civ-clone/core-unit/Rules/Defeated';
import { HeldToken, heldTokenReport } from '..';
import PlayerActionRule from '@civ-clone/core-player/Rules/Action';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { expect } from 'chai';
import setUp, { reload } from './lib/setUp';

// Where it is and who has it, by id: a failure that printed a player would print the whole game.
const at = (held: HeldToken): (string | null)[] => [
    held.city()?.name() ?? null,
    held.player()?.id() ?? null,
  ],
  is = (city: City): (string | null)[] => [city.name(), city.player().id()];

// The last defender of `city` beaten by `by`, which destroys it, as Civilization has it of one of a single citizen.
const beatLast = (game: Game, city: City, by: Player): void => {
  const [attacker, defender] = [by, city.player()].map((player) => ({
      player: () => player,
      tile: () => city.tile(),
    })),
    razed = new UnitDefeated(new Effect((): void => city.destroy()));

  game.rules.register(razed as any);
  game.rules.process(UnitDefeated as any, defender, attacker, {
    unit: () => attacker,
  });
  game.rules.unregister(razed as any);
};

describe('held tokens', (): void => {
  it('should be one of each, held by whoever has the city', async (): Promise<void> => {
    const { tokens, cao, city } = await setUp(),
      xu = city(cao, 'Xuchang', 1, 1),
      emperor = tokens.add('emperor', xu);

    expect(at(emperor)).to.deep.equal(is(xu));
    expect(tokens.holderOf('emperor') === cao).to.equal(true);
    expect(tokens.holderOf('seal')).to.equal(null);
    expect(() => tokens.add('emperor', xu)).to.throw(TypeError);
  });

  it('should go with the city, taken or given, and be held from then', async (): Promise<void> => {
    const { game, tokens, told, cao, liu, city } = await setUp(),
      xu = city(cao, 'Xuchang', 1, 1),
      emperor = tokens.add('emperor', xu);

    game.turn.increment();
    game.turn.increment();
    expect(tokens.heldFor('emperor', cao)).to.equal(2);
    xu.capture(liu);
    expect(at(emperor)).to.deep.equal(['Xuchang', liu.id()]);
    expect(tokens.heldFor('emperor', liu)).to.equal(0);
    expect(tokens.heldFor('emperor', cao)).to.equal(0);
    xu.transfer(cao);
    expect(at(emperor)).to.deep.equal(['Xuchang', cao.id()]);
    expect(told).to.deep.equal(['taken', 'taken']);
  });

  it('should go to the nearest city of whoever destroys its own, then of whoever had it, then of anyone', async (): Promise<void> => {
    const { tokens, told, cao, liu, city } = await setUp(),
      xu = city(cao, 'Xuchang', 1, 1),
      luo = city(cao, 'Luoyang', 2, 2),
      far = city(liu, 'Chengdu', 8, 8),
      near = city(liu, 'Xinye', 4, 4),
      emperor = tokens.add('emperor', xu);

    xu.destroy(liu);
    expect(at(emperor)).to.deep.equal(is(near));
    near.destroy(null);
    expect(at(emperor)).to.deep.equal(is(far));
    far.destroy(null);
    expect(at(emperor)).to.deep.equal(is(luo));
    luo.destroy(null);
    expect(at(emperor)).to.deep.equal([null, null]);
    expect(told).to.deep.equal(['taken', 'moved', 'taken', 'lost']);

    const ye = city(liu, 'Ye', 6, 6);

    expect(at(tokens.add('emperor', ye)), 'found again').to.deep.equal(is(ye));
  });

  it('should be whoever takes a city’s, when that destroys it', async (): Promise<void> => {
    const { game, tokens, cao, liu, city } = await setUp(),
      xu = city(cao, 'Xuchang', 1, 1),
      chen = city(cao, 'Chenliu', 2, 2),
      xinye = city(liu, 'Xinye', 5, 5),
      emperor = tokens.add('emperor', xu);

    beatLast(game, xu, liu);
    expect(at(emperor)).to.deep.equal(is(xinye));

    // A capture takes a citizen, and it had only the one.
    game.rules.register(
      new Captured(new Effect((taken: City): void => taken.destroy())) as any
    );
    xinye.capture(cao);
    expect(at(emperor)).to.deep.equal(is(chen));
  });

  it('should be moved by its holder, to a city of theirs, and not too often', async (): Promise<void> => {
    const { game, tokens, cao, liu, city } = await setUp({ moveEvery: 3 }),
      xu = city(cao, 'Xuchang', 1, 1),
      luo = city(cao, 'Luoyang', 3, 3),
      emperor = tokens.add('emperor', xu);

    expect(tokens.move(emperor, city(liu, 'Xinye', 5, 5))).to.equal(false);
    expect(tokens.move(emperor, luo)).to.equal(true);
    expect(at(emperor)).to.deep.equal(is(luo));
    game.turn.increment();
    expect(tokens.move(emperor, xu)).to.equal(false);
    expect(tokens.heldFor('emperor', cao), 'all the while').to.equal(1);
    game.turn.increment();
    game.turn.increment();
    expect(tokens.move(emperor, xu)).to.equal(true);
  });

  it('should be kept where a computer player would rather have it', async (): Promise<void> => {
    let computer = false;

    const { game, tokens, cao, city } = await setUp({
        automatic: () => computer,
        keepsIn: (player: Player): City => game.cities.getByPlayer(player)[1],
      }),
      emperor = tokens.add('emperor', city(cao, 'Xuchang', 1, 1)),
      safe = city(cao, 'Ye', 7, 1);

    game.rules.process(TurnStart, cao);
    expect(at(emperor)).to.deep.equal(['Xuchang', cao.id()]);
    computer = true;
    game.rules.process(TurnStart, cao);
    expect(at(emperor)).to.deep.equal(is(safe));
  });

  it('should be saved with the game', async (): Promise<void> => {
    const { game, tokens, cao, city } = await setUp(),
      luo = city(cao, 'Luoyang', 3, 3);

    tokens.move(tokens.add('emperor', city(cao, 'Xuchang', 1, 1)), luo);
    game.turn.increment();

    const loaded = reload(game),
      emperor = loaded.tokens.registry().named('emperor')!,
      [cao2] = loaded.game.players.entries(),
      [, xu2] = loaded.game.cities.entries();

    expect(at(emperor)).to.deep.equal(['Luoyang', cao2.id()]);
    expect(loaded.tokens.heldFor('emperor', cao2)).to.equal(1);
    expect(loaded.tokens.canMove(emperor, xu2), 'too soon').to.equal(false);
  });
});

describe('what a person is offered', (): void => {
  const offered = (game: Game, player: Player): number =>
    game.rules.process(PlayerActionRule, player).flat().length;

  it('should let a holder move it, and tell everyone where it is', async (): Promise<void> => {
    const { game, tokens, cao, liu, city } = await setUp(),
      xu = city(cao, 'Xuchang', 1, 1),
      emperor = tokens.add('emperor', xu);

    // Nowhere to go yet.
    expect(offered(game, cao)).to.equal(0);

    const ye = city(cao, 'Ye', 4, 4);

    city(liu, 'Chengdu', 7, 7);
    expect(offered(game, cao)).to.equal(1);
    expect(offered(game, liu)).to.equal(0);

    const [mine] = heldTokenReport(tokens, cao),
      [theirs] = heldTokenReport(tokens, liu);

    expect(mine).to.deep.equal({
      token: 'emperor',
      holder: 'Wei',
      isOwn: true,
      turns: 0,
      city: { id: xu.id(), name: 'Xuchang', x: 1, y: 1 },
      cities: [{ id: ye.id(), name: 'Ye' }],
      movesIn: 0,
    });
    expect(theirs).to.deep.equal({ ...mine, isOwn: false, cities: [] });

    tokens.move(emperor, ye);
    expect(heldTokenReport(tokens, cao)[0].movesIn).to.equal(5);
    expect(offered(game, cao)).to.equal(0);
    game.players
      .entries()
      .filter((player) => player !== cao)
      .forEach((player) =>
        expect(heldTokenReport(tokens, player)[0].movesIn).to.equal(0)
      );
  });

  it('should not offer it to a computer player', async (): Promise<void> => {
    const { game, tokens, cao, city } = await setUp({ automatic: () => true });

    tokens.add('emperor', city(cao, 'Xuchang', 1, 1));
    city(cao, 'Ye', 4, 4);
    expect(offered(game, cao)).to.equal(0);
  });
});
