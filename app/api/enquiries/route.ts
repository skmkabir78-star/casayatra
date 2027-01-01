import {NextRequest,NextResponse} from 'next/server';
import {adminDb} from '../../../lib/server';
import {siteRoot} from '../../../lib/firebase-config';
import {createHmac} from 'node:crypto';
import {FieldValue} from 'firebase-admin/firestore';
const response=(error:string,status:number)=>NextResponse.json({error},{status});
export async function POST(req:NextRequest){
 const db=adminDb(),secret=process.env.TURNSTILE_SECRET_KEY,rateSecret=process.env.ENQUIRY_RATE_SECRET;
 if(!db||!secret||!rateSecret)return response('Online enquiries are not configured. Please use another contact method.',503);
 try{
 const raw=await req.text();if(raw.length>12000)return response('Enquiry is too large.',413);
 const d=JSON.parse(raw);const fields:Record<string,number>={name:100,phone:30,email:150,destination:120,date:20,travellers:4,message:2000,subject:200,source:300};
 const clean:Record<string,string>={};for(const [k,n] of Object.entries(fields)){const v=d[k]??'';if(typeof v!=='string'||v.length>n)return response('Invalid enquiry field.',400);clean[k]=v.trim()}
 if(!clean.name||!/^\+?[0-9 ()-]{7,30}$/.test(clean.phone)||d.consent!=='yes'||(clean.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email))||(clean.travellers&&(!/^\d+$/.test(clean.travellers)||Number(clean.travellers)<1||Number(clean.travellers)>500)))return response('Please enter valid contact details and consent.',400);
 const token=d['cf-turnstile-response'];if(typeof token!=='string'||token.length>2048)return response('Please complete the verification.',400);
 const ip=req.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim()||req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()||'unknown';
 const verify=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:new URLSearchParams({secret,response:token,remoteip:ip})});const verdict=await verify.json();if(!verdict.success)return response('Verification failed. Please try again.',400);
 const rateId=createHmac('sha256',rateSecret).update(ip).digest('hex');const ref=db.doc(siteRoot+'/enquiryRate/'+rateId);const now=Date.now();
 const allowed=await db.runTransaction(async t=>{const old=(await t.get(ref)).data();const count=old&&now-old.start<3600000?old.count:0;if(count>=5)return false;t.set(ref,{start:count?old!.start:now,count:count+1,expiresAt:new Date(now+3600000)});t.set(db.collection(siteRoot+'/enquiries').doc(),{...clean,consent:true,status:'New',createdAt:FieldValue.serverTimestamp()});return true});
 return allowed?NextResponse.json({ok:true}):response('Too many enquiries. Try again later.',429);
 }catch(e){console.error('Enquiry submission error',e instanceof Error?e.message:'');return response('Unable to send enquiry. Please try again later.',500)}
}
