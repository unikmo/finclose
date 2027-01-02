import { DatabaseSync, backup } from 'node:sqlite';
import { randomBytes, randomUUID, createCipheriv, createDecipheriv, scrypt, timingSafeEqual, createHmac } from 'node:crypto';
import { promisify } from 'node:util';
import { mkdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { execFile } from 'node:child_process';

const derive=promisify(scrypt);
const passwordHash=(password,salt)=>derive(password,salt,64,{N:32768,r:8,p:3,maxmem:64*1024**2});
const fail=()=>{throw Error('Access denied')};
const hour=3600000;
export async function scan(bytes) {
  const child=execFile('/usr/bin/clamdscan',['--stream','--no-summary','-'],{timeout:15000});
  await new Promise((resolve,reject)=>{
    child.on('error',reject);
    child.stdin.on('error',reject);
    child.on('close',code=>code===0?resolve():reject(Error('quarantine')));
    child.stdin.end(bytes);
  });
}
export function openVault(dir,key,clock=Date.now){
  if(key.length!==32)fail();
  mkdirSync(dir,{recursive:true,mode:0o700});
  if(process.platform!=='win32' && (statSync(dir).mode&0o077))fail();
  const db=new DatabaseSync(join(dir,'private.sqlite'));
  db.exec('PRAGMA foreign_keys=ON; PRAGMA secure_delete=ON; PRAGMA busy_timeout=3000;');
  const version=db.prepare('PRAGMA user_version').get().user_version;
  if(version===0)db.exec('BEGIN;'+[
    'CREATE TABLE users(id TEXT PRIMARY KEY, login TEXT UNIQUE NOT NULL, salt BLOB NOT NULL, hash BLOB NOT NULL)',
    'CREATE TABLE tenants(id TEXT PRIMARY KEY, owner TEXT REFERENCES users NOT NULL)',
    'CREATE TABLE sessions(digest TEXT PRIMARY KEY, user TEXT REFERENCES users NOT NULL, expires INTEGER NOT NULL)',
    'CREATE TABLE objects(id TEXT PRIMARY KEY, tenant TEXT REFERENCES tenants NOT NULL, kind TEXT NOT NULL, expires INTEGER NOT NULL, body BLOB NOT NULL)',
    'CREATE INDEX scope ON objects(tenant,kind)',
    'CREATE TABLE attempts(subject TEXT PRIMARY KEY, n INTEGER, until_ms INTEGER)',
    'CREATE TABLE meta(check_key TEXT NOT NULL)',
    'PRAGMA user_version=1'
  ].join(';')+';COMMIT;');
  else if(version!==1)throw Error('Unknown schema');
  const digest=(scope,value)=>createHmac('sha256',key).update(scope+':'+value).digest('hex');
  const check=digest('vault','v1');
  if(!version)db.prepare('INSERT INTO meta VALUES(?)').run(check);
  if(db.prepare('SELECT check_key FROM meta').get()?.check_key!==check){db.close();fail()}
  db.exec('CREATE TABLE IF NOT EXISTS profiles(id TEXT PRIMARY KEY REFERENCES users,body BLOB NOT NULL)');
  const seal=(aad,data)=>{
    const iv=randomBytes(12), cipher=createCipheriv('aes-256-gcm',key,iv);
    cipher.setAAD(Buffer.from(aad));
    const body=Buffer.concat([cipher.update(JSON.stringify(data),'utf8'),cipher.final()]);
    return Buffer.concat([iv,cipher.getAuthTag(),body]);
  };
  const unseal=({id,kind,tenant,body,expires})=>{
    const d=createDecipheriv('aes-256-gcm',key,body.slice(0,12));
    d.setAuthTag(body.slice(12,28));
    d.setAAD(Buffer.from(JSON.stringify([tenant,id,kind,expires])));
    return JSON.parse(Buffer.concat([d.update(body.slice(28)),d.final()]).toString('utf8'));
  };
  function scope(token){
    const row=db.prepare('SELECT t.id FROM sessions s JOIN tenants t ON t.owner=s.user WHERE s.digest=? AND s.expires>?').get(digest('session',token),clock());
    if(!row)fail();
    return row.id;
  }
  function limit(subject,max){
    const row=db.prepare('INSERT INTO attempts VALUES (?,1,?) ON CONFLICT(subject) DO UPDATE SET n=n+1 RETURNING n').get(digest('limit',subject),clock()+900000);
    if(row.n>max)fail();
  }
  function purge(){
    db.prepare('DELETE FROM sessions WHERE expires<=?').run(clock());
    db.prepare('DELETE FROM attempts WHERE until_ms<=?').run(clock());
    db.prepare('DELETE FROM objects WHERE expires<=?').run(clock());
  }
  return {
    purge,scope,
    identity(token){
      const row=db.prepare('SELECT profiles.id,body FROM profiles JOIN tenants ON tenants.owner=profiles.id WHERE tenants.id=?').get(scope(token));
      if(!row)fail();
      return unseal({...row,tenant:row.id,kind:'profile',expires:0});
    },
    async auth(action,email,password,peer){
      purge();limit('peer:'+peer,40);
      if(typeof email!=='string'||typeof password!=='string'||password.length<15||password.length>128)fail();
      email=email.trim().toLowerCase();
      if(!/^[a-z0-9._+-]{1,64}@example\.invalid$/.test(email))fail();
      const login=digest('email',email);limit(login,8);
      let user=db.prepare('SELECT * FROM users WHERE login=?').get(login);
      const salt=user?.salt||randomBytes(16), hash=await passwordHash(password,salt);
      if(action==='register'&&!user){
        const id=randomUUID();
        db.exec('BEGIN IMMEDIATE');
        try {
          db.prepare('INSERT INTO users VALUES(?,?,?,?)').run(id,login,salt,hash);
          db.prepare('INSERT INTO tenants VALUES(?,?)').run(randomUUID(),id);
          db.exec('COMMIT');user={id};
        }catch(e){db.exec('ROLLBACK');throw e}
      }else if(action!=='login'||!user||!timingSafeEqual(hash,user.hash))fail();
      const profile={user_id:user.id,email,name:'Synthetic owner',email_verified:false,auth_mode:'hosteurope-rehearsal'};
      db.prepare('INSERT OR IGNORE INTO profiles VALUES(?,?)').run(user.id,seal(JSON.stringify([user.id,user.id,'profile',0]),profile));
      const token=randomBytes(32).toString('hex');
      db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(digest('session',token),user.id,clock()+hour);
      return token;
    },
    logout(token){db.prepare('DELETE FROM sessions WHERE digest=?').run(digest('session',token))},
    put(token,kind,data){
      const tenant=scope(token), id=randomUUID(),expires=clock()+24*hour;
      const body=seal(JSON.stringify([tenant,id,kind,expires]),data);
      if(body.length>2e6||db.prepare('SELECT count(*) n FROM objects WHERE tenant=?').get(tenant).n>=100)fail();
      db.prepare('INSERT INTO objects VALUES(?,?,?,?,?)').run(id,tenant,kind,expires,body);
      return id;
    },
    get(token,kind,id){
      const row=db.prepare('SELECT * FROM objects WHERE tenant=? AND kind=? AND id=? AND expires>?').get(scope(token),kind,id,clock());
      if(!row)fail();
      return unseal(row);
    },
    list(token,kind){return db.prepare('SELECT id FROM objects WHERE tenant=? AND kind=? AND expires>? ORDER BY rowid DESC').all(scope(token),kind,clock()).map(x=>x.id)},
    verify(){
      if(db.prepare('PRAGMA integrity_check').get().integrity_check!=='ok'||db.prepare('PRAGMA foreign_key_check').all().length)fail();
      const objects=db.prepare('SELECT * FROM objects').all();
      objects.forEach(unseal);
      for(const row of db.prepare('SELECT id,body FROM profiles').all())unseal({...row,tenant:row.id,kind:'profile',expires:0});
      return {objects:objects.length, users:db.prepare('SELECT count(*) n FROM users').get().n};
    },
    async backupTo(file){if(existsSync(file))fail();await backup(db,file)},
    close(){db.close()}
  }
}
