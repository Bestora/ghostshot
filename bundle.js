import {readFileSync,writeFileSync,renameSync} from 'node:fs'
import {rolldown} from 'rolldown'
const dir=process.argv[2]+'/'
const read=p=>readFileSync(p,'utf8')
const metadata=read(dir+'manifest.json')
const entry=JSON.parse(metadata)['src/main.js']
const build=await rolldown({input:dir+entry.file})
const {output:[{code}]}=await build.generate({format:'iife',name:'Ghostshot',minify:true})
await build.close()
const css=read(dir+entry.css[0]).replace(/url\(\/?(assets\/[\w.-]+\.woff2)\)/g,
  (_,file)=>'url(data:font/woff2;base64,'+readFileSync(dir+file).toString('base64')+')')
const html=read('index.html').replace('<!-- styles -->',()=>'<style id="initialStyle">'+css+'</style>')
  .replace('<!-- bundle -->',()=>'<script type="module">\n'+code.replace(/<\/script/gi,'<\\/script')+
    '\nconst initialRelease='+JSON.stringify(entry)+'\n'+read('boot.js')+'\n</script>')
// Publish only complete builds. Keep existing hashed files available for active tabs.
for(const [file,data] of [['index.html',html],['release.json',metadata]]){
  writeFileSync(dir+file+'.tmp',data)
  renameSync(dir+file+'.tmp',dir+file)
}
