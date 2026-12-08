import express from 'express';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const db = new DatabaseSync(fileURLToPath(new URL(process.env.DIALYSIS_TEST_DB === '1' ? '../.tmp/test.sqlite' : './dialysis.sqlite', import.meta.url)));
db.exec(`PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS profile (id INTEGER PRIMARY KEY CHECK(id=1), data TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS measurements (id INTEGER PRIMARY KEY AUTOINCREMENT, request_id TEXT UNIQUE NOT NULL, profile_id INTEGER NOT NULL REFERENCES profile(id), data TEXT NOT NULL);`);
const defaultProfile = {height:165,target:68,schedule:'135',fistula:'left',pacerRight:false,effusion:false,rater:'女兒',dyspBase:null,demo:false};
db.prepare('INSERT OR IGNORE INTO profile (id,data) VALUES (1,?)').run(JSON.stringify(defaultProfile));
const app = express();
app.use(express.json({limit:'256kb'}));
const profile = () => JSON.parse(db.prepare('SELECT data FROM profile WHERE id=1').get().data);
const rows = () => db.prepare('SELECT id,data FROM measurements ORDER BY id').all().map(({id,data})=>({...JSON.parse(data),id}));
const number = (v,min,max) => typeof v==='number' && Number.isFinite(v) && v>=min && v<=max;
function validProfile(p) {
  return p && number(p.height,1,300) && number(p.target,21,249) && ['135','246'].includes(p.schedule) && ['left','right'].includes(p.fistula) && typeof p.pacerRight==='boolean' && typeof p.effusion==='boolean' && typeof p.rater==='string' && p.rater.length<=100 && (p.dyspBase===null || Number.isInteger(p.dyspBase) && p.dyspBase>=1 && p.dyspBase<=5) && typeof p.demo==='boolean';
}
function validRecord(r) {
  if (!r || !Number.isSafeInteger(r.ts) || r.ts<0 || r.ts>8640000000000000 || !['home','post'].includes(r.type) || !number(r.weight,20.00001,249.99999) || !number(r.sbp,1,1000) || !number(r.dbp,1,1000) || !number(r.hr,1,1000) || !Array.isArray(r.skin) || r.skin.length!==3 || !r.skin.every(x=>number(x,0.00001,10000)) || !(r.lw===null || number(r.lw,5,70)) || typeof r.rater!=='string' || r.rater.length>100 || !Number.isInteger(r.dysp) || r.dysp<1 || r.dysp>10 || typeof r.waited!=='boolean' || typeof r.remeasured!=='boolean') return false;
  const mean=r.skin.reduce((a,b)=>a+b,0)/3;
  return Math.sqrt(r.skin.reduce((a,b)=>a+(b-mean)**2,0)/2)/mean*100<=10;
}
const saveProfile = p => db.prepare('UPDATE profile SET data=? WHERE id=1').run(JSON.stringify(p));
const insert = (id,r,p) => db.prepare('INSERT INTO measurements(request_id,profile_id,data) VALUES (?,1,?)').run(id,JSON.stringify({...r,profileSnapshot:p}));
function transaction(fn) { db.exec('BEGIN IMMEDIATE'); try { fn(); db.exec('COMMIT'); } catch(e) { db.exec('ROLLBACK'); throw e; } }
app.get('/api/state', (req,res)=>res.json({profile:profile(),records:rows()}));
app.put('/api/profile', (req,res)=>{ if(!validProfile(req.body)) return res.status(400).json({error:'Invalid profile'}); saveProfile(req.body); res.json({profile:profile()}); });
app.post('/api/measurements', (req,res)=>{
  const {requestId,record}=req.body || {};
  if(typeof requestId!=='string' || !/^[a-f0-9-]{36}$/.test(requestId) || !validRecord(record)) return res.status(400).json({error:'Invalid measurement'});
  const old=db.prepare('SELECT id,data FROM measurements WHERE request_id=?').get(requestId);
  if(old) return res.json({...JSON.parse(old.data),id:old.id});
  const result=insert(requestId,record,profile());
  res.status(201).json({...record,profileSnapshot:profile(),id:Number(result.lastInsertRowid)});
});
app.post('/api/demo', (req,res)=>{
  const {profile:p,records}=req.body || {};
  if(!validProfile(p) || !p.demo || !Array.isArray(records) || records.length>100 || !records.every(validRecord)) return res.status(400).json({error:'Invalid demo data'});
  if(rows().length && req.body.confirmReplace!==true) return res.status(409).json({error:'Confirmation required'});
  transaction(()=>{db.exec('DELETE FROM measurements'); saveProfile(p); records.forEach((r,i)=>insert(`demo-${Date.now()}-${i}`,r,p));});
  res.json({profile:profile(),records:rows()});
});
app.delete('/api/measurements', (req,res)=>{ if(req.body?.confirm!==true) return res.status(400).json({error:'Confirmation required'}); db.exec('DELETE FROM measurements'); res.json({profile:profile(),records:[]}); });
const csvCell = value => { let s=value==null?'':String(value); if(/^[\s\u0000-\u001f]*[=+\-@]/.test(s)) s="'"+s; return '"'+s.replaceAll('"','""')+'"'; };
app.get('/api/measurements.csv', (req,res)=>{
  const fields=['id','timestamp_utc','type','weight_kg','sbp_mmHg','dbp_mmHg','hr_beats_per_min','skin1_au','skin2_au','skin3_au','lw_percent','rater','dysp','waited','remeasured'];
  const lines=rows().map(r=>[r.id,new Date(r.ts).toISOString(),r.type,r.weight,r.sbp,r.dbp,r.hr,...r.skin,r.lw,r.rater,r.dysp,r.waited,r.remeasured].map(csvCell).join(','));
  res.set({'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="measurements.csv"','Cache-Control':'no-store'}).send('\ufeff'+fields.join(',')+'\r\n'+lines.join('\r\n')+'\r\n');
});
app.get('/reference', (req,res)=>res.sendFile(fileURLToPath(new URL('../../index.html',import.meta.url))));
app.use(express.static(fileURLToPath(new URL('../public',import.meta.url))));
app.use((err,req,res,next)=>{ console.error(err); res.status(err.status || 500).json({error:'Unable to save data'}); });
const port=process.env.PORT || 3002;
app.listen(port,'127.0.0.1',(error)=>{ if(error) { console.error(error); process.exitCode=1; return; } console.log(`Open http://localhost:${port}`); });
