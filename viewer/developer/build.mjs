// A separate entry point. Neither player build imports this directory.
import {build} from 'vite'
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
const read=path=>readFileSync(path,'utf8')
const result=await build({configFile:false,publicDir:false,build:{
  write:false,lib:{entry:'developer/main.js',formats:['iife'],name:'CastReview'}
}})
let code=result[0].output[0].code
for(const file of ['officer.glb','investigator.glb']){
  if(!code.includes('/'+file))throw Error('Missing '+file)
  code=code.replace('/'+file,'data:model/gltf-binary;base64,'+readFileSync('public/'+file).toString('base64'))
}
const html=read('developer/index.html').replace(/<script type="module".*?<\/script>/,()=>
  '<script>/*'+read('node_modules/three/LICENSE')+'*/\n'+code+'</script>')
mkdirSync('cast-dist',{recursive:true})
writeFileSync('cast-dist/Cast.html',html)

const music=await build({configFile:false,publicDir:false,build:{
  write:false,lib:{entry:'developer/music.js',formats:['iife'],name:'MusicStudio'}
}})
const page=read('developer/music.html').replace(/<script type="module".*?<\/script>/,()=>
  '<script>'+music[0].output[0].code+'</script>')
writeFileSync('cast-dist/music.html',page.replace('./index.html','Cast.html?menu=1'))
