// Package the Vite output into one portable file for offline review.
import {readFileSync,writeFileSync} from 'node:fs'
const html=readFileSync('dist/index.html','utf8')
const model=readFileSync('public/officer.glb').toString('base64')
const license=['three','@fontsource/oswald','@fontsource/rye'].map(pkg=>readFileSync('node_modules/'+pkg+'/LICENSE','utf8')).join('\n')
const output=html.replace(/<script type="module"[^>]*src="([^"]+)"><\/script>/,(_,path)=>{
  const script=readFileSync('dist/'+path,'utf8').replace('./officer.glb','data:model/gltf-binary;base64,'+model)
  if(!script.includes(model)) throw Error('Model path missing')
  return '<script type="module">/*'+license+'*/\n'+script+'</script>'
})
if(output===html) throw Error('Entry point missing')
writeFileSync('dist/Deputy.html',output)
