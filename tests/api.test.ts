import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {readFile} from 'node:fs/promises';
import {once} from 'node:events';
import {createApp} from '../server/app';
import {publicIP,validateTarget} from '../server/probe';
import {hashPassword,verifyPassword} from '../server/auth';
test('password hashing and verification',()=>{const p=hashPassword('strong-password');assert.notEqual(p,'strong-password');assert.ok(verifyPassword('strong-password',p));assert.ok(!verifyPassword('wrong',p));});
test('probe target restrictions',()=>{for(const ip of ['127.0.0.1','10.0.0.1','169.254.169.254','::1','::ffff:192.168.1.1','100.64.0.1'])assert.equal(publicIP(ip),false);assert.equal(publicIP('8.8.8.8'),true);for(const u of ['http://example.com','https://localhost','https://foo.local','https://example.com:8443','https://a:b@example.com'])assert.throws(()=>validateTarget(u));assert.equal(validateTarget('https://example.com').hostname,'example.com');});
test('REST API integration with embedded PostgreSQL engine and stubbed probe',async()=>{
 const pg=new PGlite();await pg.exec(await readFile(new URL('../server/schema.sql',import.meta.url),'utf8'));
 const app=createApp(pg,async()=>({ok:true,status:200,latency:123,error:null}));
 const server=app.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+(server.address() as any).port+'/api';
 const req=(path:string,method='GET',body?:unknown,token?:string)=>fetch(base+path,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},...(body?{body:JSON.stringify(body)}:{})});
 try{
 assert.equal((await req('/health')).status,200);
 assert.equal((await req('/monitors')).status,401);
 const creds={email:'a@example.com',password:'long-password-123'};const a=await req('/auth/register','POST',creds);assert.equal(a.status,201);const {token}=await a.json();
 assert.equal((await req('/auth/register','POST',creds)).status,409);
 assert.equal((await req('/auth/login','POST',{...creds,password:'wrong-password-123'})).status,401);
 assert.equal((await req('/auth/login','POST',creds)).status,200);
 const b=await req('/auth/register','POST',{...creds,email:'b@example.com'});const other=(await b.json()).token;
 assert.equal((await req('/monitors','POST',{name:'Bad',url:'http://example.com'},token)).status,400);
 const added=await req('/monitors','POST',{name:'Website',url:'https://example.com'},token);assert.equal(added.status,201);const m=await added.json();
 assert.equal((await req('/monitors','GET',undefined,other)).status,200);
 assert.deepEqual(await (await req('/monitors','GET',undefined,other)).json(),[]);
 assert.equal((await req('/monitors/'+m.id+'/check','POST',undefined,other)).status,404);
 assert.equal((await req('/monitors/'+m.id,'DELETE',undefined,other)).status,404);
 const result=await req('/monitors/'+m.id+'/check','POST',undefined,token);assert.equal(result.status,200);assert.equal((await result.json()).latency,123);
 const list=await (await req('/monitors','GET',undefined,token)).json();assert.equal(list[0].checks.length,1);assert.equal(list[0].checks[0].ok,true);
 assert.equal((await req('/monitors/'+m.id,'DELETE',undefined,token)).status,204);
 assert.deepEqual(await (await req('/monitors','GET',undefined,token)).json(),[]);
 assert.equal((await req('/auth/logout','POST',undefined,token)).status,204);
 assert.equal((await req('/monitors','GET',undefined,token)).status,401);
 }finally{await new Promise<void>(r=>server.close(()=>r()));await pg.close();}
});
