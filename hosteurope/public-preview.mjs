// Public preview. No Next API runtime, account data, mail transport or dynamic file access.
import {createServer} from 'node:http';
import {readFileSync,readdirSync} from 'node:fs';
import {extname,join} from 'node:path';
const revision=readFileSync('REVISION','utf8').trim();
if(!/^[a-f0-9]{40}$/.test(revision))throw Error('Missing revision');
const pages=new Map(),assets=new Map();
const routes='index how-it-works pricing contact faq legal privacy terms usa uk partners accounting-firms e-residency e-residency-accounting steuerberater germany cross-border georgia small-business solo-freelance'.split(' ');
for(const name of routes){
 const html=readFileSync('.next/server/app/'+name+'.html');
 if(!html.includes('preview-note')||/<form\b|type="(?:file|password)"/i.test(html.toString()))throw Error('Unsafe preview '+name);
 pages.set(name==='index'?'/':'/'+name,[html,readFileSync('.next/server/app/'+name+'.rsc')]);
}
for(const [file,mime] of [['sitemap.xml','application/xml'],['robots.txt','text/plain'],['icon.png','image/png']]){
 assets.set('/'+file,[readFileSync('.next/server/app/'+file+'.body'),mime]);
}
assets.set('/coverage',[readFileSync('coverage.html'),'text/html; charset=utf-8']);
const types={'.css':'text/css','.js':'text/javascript','.woff2':'font/woff2','.png':'image/png','.svg':'image/svg+xml'};
for(const [dir,prefix] of [['.next/static','/_next/static/'],['public/brand','/brand/']]){
 for(const file of readdirSync(dir,{recursive:true})){
  const mime=types[extname(file)];
  if(mime)assets.set(prefix+file,[readFileSync(join(dir,file)),mime]);
 }
}
createServer((req,res)=>{
 const send=(code,data,type='application/json')=>{
  res.writeHead(code,{'Content-Type':type,'Content-Length':Buffer.byteLength(data)});
  res.end(req.method==='HEAD'?undefined:data);
 };
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('Cache-Control','no-store');
 res.setHeader('Referrer-Policy','no-referrer');
 res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; form-action 'none'; base-uri 'self'; object-src 'none'");
 const closed=()=>send(403,JSON.stringify({error:'Public preview only. Accounts and intake are closed.'}));
 if(!['GET','HEAD'].includes(req.method))return closed();
 let path;
 try{path=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/\/+$/,'')||'/'}catch{return send(400,'{}')}
 if(path==='/api/health'||path==='/api/runtime')return send(200,JSON.stringify({ok:true,mode:'PUBLIC_PREVIEW',hosting:'Host Europe',revision,accounts:false,uploads:false,real_data_allowed_by_config:false}));
 if(path.startsWith('/api/'))return closed();
 if(pages.has(path)){
  res.setHeader('Link','</coverage>; rel="related"; title="Market coverage"');
  res.setHeader('Vary','RSC');
  const rsc=req.headers.rsc==='1';
  return send(200,pages.get(path)[rsc?1:0],rsc?'text/x-component':'text/html; charset=utf-8');
 }
 if(assets.has(path))return send(200,...assets.get(path));
 if(['/prepare','/packs','/start/do-bookkeeping','/start/balance-books','/demo'].includes(path)){
  res.writeHead(307,{Location:'/how-it-works#sample-preview'});return res.end();
 }
 send(404,'Page unavailable in this preview.','text/plain');
}).listen(Number(process.argv[2]||3461),'127.0.0.1');
