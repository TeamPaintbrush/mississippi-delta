// Package the Vite output into one portable file for offline review.
import {readFileSync,writeFileSync} from 'node:fs'
const dir=process.argv.includes('--developer')?'dev-dist/':'dist/'
const html=readFileSync(dir+'index.html','utf8')

const license=['three','@fontsource/oswald','@fontsource/rye'].map(pkg=>readFileSync('node_modules/'+pkg+'/LICENSE','utf8')).join('\n')
const output=html.replace(/<script type="module"[^>]*src="([^"]+)"><\/script>/,(_,path)=>{
  let script=readFileSync(dir+path,'utf8')
  for(const name of ['officer.glb','investigator.glb']){
    const model=readFileSync('public/'+name).toString('base64')
    if(!script.includes('./'+name)) throw Error('Model path missing')
    script=script.replace('./'+name,'data:model/gltf-binary;base64,'+model)
  }
  return '<script type="module">/*'+license+'*/\n'+script+'</script>'
})
if(output===html) throw Error('Entry point missing')
writeFileSync(dir+'Deputy.html',output.replace('<html ', '<html data-offline '))
