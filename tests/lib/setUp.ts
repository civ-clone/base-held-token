import { HeldToken, HeldTokens, heldTokenRules } from '../..';
import City from '@civ-clone/core-city/City';
import CityCreated from '@civ-clone/core-city/Rules/Created';
import CityDestroyed from '@civ-clone/core-city/Rules/Destroyed';
import Civilization from '@civ-clone/core-civilization/Civilization';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Generator from '@civ-clone/core-world-generator/Generator';
import { HeldTokenOptions } from '../../heldTokens';
import { Land } from '@civ-clone/core-terrain/Types';
import Player from '@civ-clone/core-player/Player';
import Terrain from '@civ-clone/core-terrain/Terrain';
import World from '@civ-clone/core-world/World';
import { hydrate } from '@civ-clone/core-save-game/hydrate';
import { registerClasses } from '@civ-clone/core-save-game/registerClasses';
import { save } from '@civ-clone/core-save-game/save';

export class Field extends Land {}
export class Wei extends Civilization {}
export class Shu extends Civilization {}

class Fields extends Generator {
  async generate(): Promise<Terrain[]> {
    return Array.from({ length: 81 }, () => new Field());
  }
}

export const newGame = (options: HeldTokenOptions = {}) => {
  const game = new Game(),
    tokens = new HeldTokens(game, options);

  game.rules.register(
    new CityCreated(
      new Effect((city: City): void => game.cities.register(city))
    ) as any,
    new CityDestroyed(
      new Effect((city: City): void => game.cities.unregister(city))
    ) as any,
    ...(heldTokenRules(tokens, 'test') as any[])
  );
  game.engine.registerPlugins({ '@civ-clone/base-held-token': 'test' });
  registerClasses(game);
  game.classes.register(...([Field, Wei, Shu, HeldToken] as any[]));

  return { game, tokens };
};

export const setUp = async (options: HeldTokenOptions = {}) => {
  const { game, tokens } = newGame(options),
    world = await new World(
      new Fields(9, 9, { wrapX: false, wrapY: false }),
      game.rules,
      game.landMasses
    ).build(),
    told: string[] = [],
    [cao, liu] = [Wei, Shu].map((CivilizationType) => {
      const player = new Player(game.rules);

      player.setCivilization(new CivilizationType());
      game.players.register(player);

      return player;
    });

  ['taken', 'moved', 'lost'].forEach((what) =>
    game.engine.on(`held-token:${what}`, () => told.push(what))
  );

  return {
    game,
    tokens,
    told,
    cao,
    liu,
    city: (player: Player, name: string, x: number, y: number): City =>
      new City(player, world.get(x, y), name, game.rules),
  };
};

export const reload = (game: Game): ReturnType<typeof newGame> => {
  const file = save(game, { name: 'test', createdAt: 0 }),
    loaded = newGame();

  hydrate(JSON.parse(JSON.stringify(file)), loaded.game);

  return loaded;
};

export default setUp;
