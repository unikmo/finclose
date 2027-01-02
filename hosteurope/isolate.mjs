// Build to a new private directory. Never copy an environment file, SDK or Next server.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {stripTypeScriptTypes} from 'node:module';
const out=process.argv[2];
process.umask(0o077);
mkdirSync(out,{mode:0o700});
const sources=['start','pilot','rehearsal','fx','review','vault'].map(n=>'hosteurope/'+n+'.mjs')
 .concat(['balance-control','state-references','strict-statement','statement-intake','statement-prep','statement-accounting','categorisation-engine','reconciliation','jurisdictions','eu-market-review','review-pack'].map(n=>'lib/'+n+'.ts'));
function emit(name,data){
 if(name.includes('..')||name.startsWith('/'))throw Error('unsafe path');
 const dest=join(out,name);
 mkdirSync(dirname(dest),{recursive:true});
 writeFileSync(dest,data,{flag:'wx'});
}
function checked(name,text){
 if(/firebase-admin|firebase\/(auth|app|storage|database|firestore)|firebasedatabase\.app|firebaseio\.com|googleapis\.com|firebaseapp\.com|gstatic\.com\/firebase/i.test(text))throw Error('external backend: '+name);
 emit(name,text);
}
for(const name of sources){
 let code=readFileSync(name,'utf8');
 if(name.endsWith('.ts'))code=stripTypeScriptTypes(code).replace(/from '(\.\/[\w-]+)'/g,"from '$1.mjs'");
 code=code.replace(/\.ts'/g,".mjs'");
 for(const m of code.matchAll(/(?:\bfrom\s+|^\s*import\s+|\bimport\s*\(\s*)['"]([^'"]+)['"]/gm))
  if(!/^(?:node:|\.\.?\/)/.test(m[1]))throw Error('non-local import '+m[1]);
 checked(name.replace(/\.ts$/,'.mjs'),code);
}
const page='.next/server/app/prepare.html';
for(const name of [page,'hosteurope/prepare.js','hosteurope/prepare.html'])checked(name,readFileSync(name,'utf8'));
const assets=new Set([...readFileSync(page,'utf8').matchAll(/\/_next\/static\/([a-z0-9_\-./\[\]]+\.(?:js|css|woff2))/gi)].map(m=>'.next/static/'+m[1]));
if(!assets.size)throw Error('missing prepared client');
for(const name of assets)checked(name,readFileSync(name));
for(const name of ['app/icon.png','public/brand/finbuks-icon-approved.png'])emit(name,readFileSync(name));
console.log('Isolated statement runtime',sources.length,'modules',assets.size,'client assets');
