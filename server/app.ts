import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import {randomUUID} from 'node:crypto';
import {z} from 'zod';
import {hashPassword,verifyPassword,newToken,tokenHash} from './auth';
import {probe,validateTarget,type Probe} from './probe';
export type DB={query:(sql:string,args?:any[])=>Promise<{rows:any[]}>};
const credentials=z.object({email:z.string().email().max(254).transform(v=>v.toLowerCase()),password:z.string().min(12).max(128)});
const monitorSchema=z.object({name:z.string().trim().min(1).max(80),url:z.string().url().max(2048)});
export function createApp(db:DB,check:(url:string)=>Promise<Probe>=probe){
 const app=express();app.disable('x-powered-by');app.use(helmet());app.use(express.json({limit:'16kb'}));
 app.use('/api',rateLimit({windowMs:60000,limit:100,standardHeaders:'draft-7',legacyHeaders:false}));
 const authLimit=rateLimit({windowMs:60000,limit:10,standardHeaders:'draft-7',legacyHeaders:false});
 const getToken=(header:string|undefined)=>header?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
 app.get('/api/health',async(_req,res)=>{await db.query('SELECT 1');res.json({status:'ok'});});
 async function session(id:string){const token=newToken();await db.query("INSERT INTO sessions VALUES($1,$2,now()+interval '8 hours')",[tokenHash(token),id]);return {token};}
 app.post('/api/auth/register',authLimit,async(req,res)=>{
  const {email,password}=credentials.parse(req.body);const id=randomUUID();
  try{await db.query('INSERT INTO users VALUES($1,$2,$3)',[id,email,hashPassword(password)]);}catch(e:any){if(e.code==='23505'){res.status(409).json({error:'Email already registered'});return;}throw e;}
  res.status(201).json(await session(id));
 });
 app.post('/api/auth/login',authLimit,async(req,res)=>{
  const {email,password}=credentials.parse(req.body);
  const user=(await db.query('SELECT * FROM users WHERE email=$1',[email])).rows[0];
  if(!user||!verifyPassword(password,user.password_hash)){res.status(401).json({error:'Invalid credentials'});return;}
  res.json(await session(user.id));
 });
 app.use('/api',async(req,res,next)=>{
  const token=getToken(req.headers.authorization);if(!token){res.status(401).json({error:'Sign in required'});return;}
  const row=(await db.query('SELECT user_id FROM sessions WHERE token_hash=$1 AND expires_at>now()',[tokenHash(token)])).rows[0];
  if(!row){res.status(401).json({error:'Session expired'});return;}res.locals.user=row.user_id;res.locals.token=token;next();
 });
 app.post('/api/auth/logout',async(_req,res)=>{await db.query('DELETE FROM sessions WHERE token_hash=$1',[tokenHash(res.locals.token)]);res.status(204).end();});
 app.get('/api/monitors',async(_req,res)=>{
  const rows=(await db.query('SELECT id,name,url FROM monitors WHERE user_id=$1 ORDER BY created_at DESC',[res.locals.user])).rows;
  for(const row of rows)row.checks=(await db.query('SELECT checked_at AS time,status,latency,ok,error FROM checks WHERE monitor_id=$1 ORDER BY checked_at DESC LIMIT 50',[row.id])).rows.reverse();
  res.json(rows);
 });
 app.post('/api/monitors',async(req,res)=>{
  const {name,url}=monitorSchema.parse(req.body);try{validateTarget(url);}catch(e){res.status(400).json({error:(e as Error).message});return;}
  const count=(await db.query('SELECT count(*)::int AS n FROM monitors WHERE user_id=$1',[res.locals.user])).rows[0].n;
  if(count>=25){res.status(409).json({error:'Monitor limit reached'});return;}
  const id=randomUUID();await db.query('INSERT INTO monitors(id,user_id,name,url) VALUES($1,$2,$3,$4)',[id,res.locals.user,name,url]);res.status(201).json({id,name,url,checks:[]});
 });
 app.delete('/api/monitors/:id',async(req,res)=>{
  if(!z.string().uuid().safeParse(req.params.id).success){res.status(404).end();return;}
  const rows=(await db.query('DELETE FROM monitors WHERE id=$1 AND user_id=$2 RETURNING id',[req.params.id,res.locals.user])).rows;res.status(rows.length?204:404).end();
 });
 const pending=new Set<string>();
 app.post('/api/monitors/:id/check',async(req,res)=>{
  if(!z.string().uuid().safeParse(req.params.id).success){res.status(404).end();return;}
  const row=(await db.query('SELECT * FROM monitors WHERE id=$1 AND user_id=$2',[req.params.id,res.locals.user])).rows[0];
  if(!row){res.status(404).json({error:'Monitor not found'});return;}
  if(pending.has(row.id)||pending.size>=10){res.status(429).json({error:'Check already running or server busy'});return;}
  pending.add(row.id);
  try{const c=await check(row.url);const saved=(await db.query('INSERT INTO checks(id,monitor_id,status,latency,ok,error) VALUES($1,$2,$3,$4,$5,$6) RETURNING checked_at AS time,status,latency,ok,error',[randomUUID(),row.id,c.status,c.latency,c.ok,c.error])).rows[0];res.json(saved);}finally{pending.delete(row.id);}
 });
 app.use('/api',(_req,res)=>{res.status(404).json({error:'Not found'});});
 app.use((err:any,_req:express.Request,res:express.Response,_next:express.NextFunction)=>{if(err instanceof z.ZodError||err.status===400){res.status(400).json({error:'Invalid input. Use a valid email and password of 12+ characters.'});return;}console.error(err.message);res.status(500).json({error:'Internal server error'});});
 return app;
}
