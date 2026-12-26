import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { handle } from './lib/api.mjs';
import { catalogArt } from './lib/catalog-art.mjs';
const files = new Map([['/','index.html'],...['style.css','glass.css','pixora.css','ui.js','pixora-ui.js','primitives.js','art/pixora.webp','fonts/AradFDVF.woff2','art/glass-shop.svg'].map(x=>[`/${x}`,x]),...['pickle','fruit','pot','jewel','shop'].map(x=>[`/art/${x}.svg`,`art/${x}.svg`])]);
const types={html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',svg:'image/svg+xml',woff2:'font/woff2',webp:'image/webp'};
const port=Number(process.env.PORT||3000);
http.createServer(async (req,res)=>{try{
 const path=new URL(req.url,'http://localhost').pathname;
 const art=path.match(/^\/art\/catalog\/(\d{1,2})-(\d{1,2})\.svg$/);if(art){const svg=catalogArt(+art[1],+art[2]);res.writeHead(svg?200:404,{'Content-Type':'image/svg+xml','Cache-Control':'public,max-age=86400','X-Content-Type-Options':'nosniff'});res.end(svg||'');return}
 if(path.startsWith('/api/')){
  const chunks=[];let size=0;
  for await(const chunk of req){size+=chunk.length;if(size>128*1024){res.writeHead(413,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify({error:'فایل یا درخواست بیش از حد بزرگ است.'}));return}chunks.push(chunk)}
  const result=await handle(new Request(`http://localhost${req.url}`,{method:req.method,headers:req.headers,body:['GET','HEAD'].includes(req.method)?undefined:Buffer.concat(chunks)}));
  res.writeHead(result.status,Object.fromEntries(result.headers));res.end(Buffer.from(await result.arrayBuffer()));return;
 }
 const file=files.get(path);if(!file){res.writeHead(404);res.end('Not found');return}
 res.writeHead(200,{'Content-Type':types[file.split('.').at(-1)],'X-Content-Type-Options':'nosniff'});res.end(await readFile(new URL(`./public/${file}`,import.meta.url)));
}catch{if(!res.headersSent)res.writeHead(500);res.end('Unexpected error')}}).listen(port,'127.0.0.1',()=>console.log(`PIXORA → http://localhost:${port}`));
