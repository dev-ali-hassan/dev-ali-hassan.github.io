import type {StoryStage} from './cinematicState';

export function activeNavigation(stage:StoryStage):'#story'|'#collection'|undefined {
  return stage>=20?'#story':stage===10?'#collection':undefined;
}
