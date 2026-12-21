import {lookup} from 'node:dns/promises';
import https from 'node:https';
import ipaddr from 'ipaddr.js';
export type Probe={status:number|null;latency:number;ok:boolean;error:string|null};
export function validateTarget(raw:string):URL{
 const u=new URL(raw);
 if(u.protocol!=='https:'||u.username||u.password||u.port&&u.port!=='443'||u.hash) throw new Error('Use a public HTTPS URL on port 443, without credentials or fragments.');
 if(u.hostname==='localhost'||u.hostname.endsWith('.local')||u.hostname.endsWith('.internal')) throw new Error('Private targets are not permitted.');
 return u;
}
export function publicIP(address:string):boolean{
 try {return ipaddr.process(address).range()==='unicast';} catch{return false;}
}
export async function probe(raw:string):Promise<Probe>{
 const start=Date.now();
 try {
  const u=validateTarget(raw);
  const addresses=await Promise.race([lookup(u.hostname.replace(/^\[|\]$/g,''),{all:true}),new Promise<never>((_,reject)=>{const t=setTimeout(()=>reject(new Error('DNS timeout')),4000);t.unref();})]);
  if(!addresses.length||addresses.some(a=>!publicIP(a.address)))throw new Error('Target resolves to a non-public IP');
  const a=addresses[0];
  const status=await new Promise<number>((resolve,reject)=>{
   const req=https.request(u,{method:'HEAD',agent:false,lookup:(_host,opts,cb)=>{
    if(opts.all) cb(null,[a]); else cb(null,a.address,a.family);
   }},res=>{res.resume();resolve(res.statusCode??0);});
   const timer=setTimeout(()=>req.destroy(new Error('Request timeout')),8000);
   req.on('close',()=>clearTimeout(timer));req.on('error',reject);req.end();
  });
  return {status,latency:Date.now()-start,ok:status>=200&&status<400,error:status>=400?'HTTP '+status:null};
 }catch(e){return {status:null,latency:Date.now()-start,ok:false,error:e instanceof Error?e.message:'Probe failed'};}
}
