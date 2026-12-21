import {readFileSync,writeFileSync} from 'node:fs'
let html=readFileSync('town-dist/town.html','utf8')
html=html.replace(/<script type="module"[^>]*src="([^"]+)"><\/script>/,(_,path)=>{
  let js=readFileSync('town-dist/'+path,'utf8')
  for(const file of ['officer.glb','investigator.glb','motor-inn.glb','delta-kit.glb']){
    const model=readFileSync('public/'+file).toString('base64')
    if(!js.includes('./'+file))throw Error('Model path was not found')
    js=js.replaceAll('./'+file,'data:model/gltf-binary;base64,'+model)
  }
  const license=readFileSync('node_modules/three/LICENSE','utf8')
  const fonts=readFileSync('node_modules/@fontsource/oswald/LICENSE','utf8')
  return '<script type="module">/*'+license+'\n'+fonts+'*/\n'+js+'</script>'
})
html=html.replace(/<link rel="stylesheet"[^>]*href="([^"]+)">/g,(_,path)=>'<style>'+readFileSync('town-dist/'+path,'utf8')+'</style>')
if(!html.includes('data:model/gltf-binary;base64,')) throw Error('Entry point missing')
writeFileSync('town-dist/Town.html',html.replace('<html ', '<html data-offline '))
