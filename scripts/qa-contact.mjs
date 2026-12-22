import sharp from 'sharp';
const frames=[0,2,4,6,8,10,12,15];
const tiles=await Promise.all(frames.map(async(n)=>({input:await sharp(`qa/upgrade/mist-final-${String(n).padStart(2,'0')}.jpg`).resize(400,225,{fit:'cover'}).toBuffer()})));
await sharp({create:{width:1600,height:450,channels:3,background:'#F7F3EE'}}).composite(tiles.map((t,i)=>({...t,left:(i%4)*400,top:Math.floor(i/4)*225}))).jpeg({quality:88}).toFile('qa/upgrade/mist-contact.jpg');
