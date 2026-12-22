import sharp from 'sharp';
import {mkdir} from 'node:fs/promises';

// Format/size optimization only: no generated imagery, retouching, or source edits.
await mkdir('public/assets',{recursive:true});
for(const [source,name] of [['ROSE.jpg','rose'],['public/assets/iris-photograph.jpg','iris'],['sadalwood.jpg','sandalwood']]){
  const output=`public/assets/ingredient-${name}.webp`;
  await sharp(source).autoOrient().resize({width:900,height:1200,fit:'inside',withoutEnlargement:true}).webp({quality:92}).toFile(output);
  console.log(output);
}
