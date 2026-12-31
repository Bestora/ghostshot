import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname,resolve} from 'node:path'
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.mp3':'audio/mpeg','.svg':'image/svg+xml'}
createServer(async(req,res)=>{
  try{
    const path=new URL(req.url,'http://localhost').pathname
    const file=resolve('dist','.'+(path==='/'?'/index.html':path))
    if(!file.startsWith(resolve('dist')+'/'))throw Error()
    const bytes=await readFile(file)
    res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream','Cache-Control':path.startsWith('/assets/')?'public,max-age=31536000,immutable':'no-store'})
    res.end(bytes)
  }catch{res.writeHead(404);res.end()}
}).listen(3000,'0.0.0.0')
