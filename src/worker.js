// SHIVANI Passbook: app (public/ folder) + live sync API (/g/...) in one Worker. D1 binding: DB
const C={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET,PUT,OPTIONS','Access-Control-Allow-Headers':'Content-Type,X-Key,If-Match','Access-Control-Max-Age':'86400'};
const J=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{...C,'Content-Type':'application/json','Cache-Control':'no-store'}});
const sha=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(x=>x.toString(16).padStart(2,'0')).join('');
const CH=900000;
let ready=false;
async function init(db){if(ready)return;await db.batch([db.prepare('CREATE TABLE IF NOT EXISTS meta(gid TEXT PRIMARY KEY,kh TEXT,etag TEXT,n INTEGER,at INTEGER)'),db.prepare('CREATE TABLE IF NOT EXISTS chunks(gid TEXT,etag TEXT,i INTEGER,d TEXT,PRIMARY KEY(gid,etag,i))')]);ready=true;}
export default{async fetch(req,env){
 if(req.method==='OPTIONS')return new Response(null,{headers:C});
 const path=new URL(req.url).pathname;
 if(path==='/sync-ping')return J({ok:true,app:'shivani-sync',db:!!env.DB});
 const m=path.match(/^\/g\/([A-Z0-9]{12})(\/rev)?$/);
 if(!m)return env.ASSETS?env.ASSETS.fetch(req):J({ok:true,app:'shivani-sync'});
 if(!env.DB)return J({error:'D1 database DB not bound'},500);
 const db=env.DB;await init(db);
 const key=req.headers.get('X-Key')||'';if(!/^[A-Z0-9]{24}$/.test(key))return J({error:'bad key'},403);
 const kh=await sha(key),gid=m[1];
 const meta=await db.prepare('SELECT * FROM meta WHERE gid=?').bind(gid).first();
 if(meta&&meta.kh!==kh)return J({error:'forbidden'},403);
 if(req.method==='GET'){
  if(!meta)return J({error:'not found'},404);
  if(m[2])return J({etag:meta.etag,at:meta.at});
  const r=await db.prepare('SELECT d FROM chunks WHERE gid=? AND etag=? ORDER BY i').bind(gid,meta.etag).all();
  return new Response(r.results.map(x=>x.d).join(''),{headers:{...C,'Content-Type':'application/json','Cache-Control':'no-store'}});
 }
 if(req.method==='PUT'&&!m[2]){
  const ifm=req.headers.get('If-Match')||'*';
  if(meta?ifm!==meta.etag:ifm!=='*')return J({error:'conflict'},412);
  const body=await req.text();
  if(!body.startsWith('{"data":')||body.length>20000000)return J({error:'bad body'},400);
  const etag=crypto.randomUUID().replace(/-/g,''),n=Math.ceil(body.length/CH)||1,st=[];
  for(let i=0;i<n;i++)st.push(db.prepare('INSERT INTO chunks VALUES(?,?,?,?)').bind(gid,etag,i,body.slice(i*CH,(i+1)*CH)));
  await db.batch(st);
  const u=meta?await db.prepare('UPDATE meta SET etag=?,n=?,at=? WHERE gid=? AND etag=?').bind(etag,n,Date.now(),gid,meta.etag).run()
              :await db.prepare('INSERT OR IGNORE INTO meta VALUES(?,?,?,?,?)').bind(gid,kh,etag,n,Date.now()).run();
  if(!u.meta.changes){await db.prepare('DELETE FROM chunks WHERE gid=? AND etag=?').bind(gid,etag).run();return J({error:'conflict'},412);}
  await db.prepare('DELETE FROM chunks WHERE gid=? AND etag<>?').bind(gid,etag).run();
  return J({etag});
 }
 return J({error:'method'},405);
}};
