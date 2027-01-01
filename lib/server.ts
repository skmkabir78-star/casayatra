import 'server-only';
import {cache} from 'react';
import {getApps,initializeApp,cert} from 'firebase-admin/app';
import {getFirestore} from 'firebase-admin/firestore';
import {defaultSettings,seed,Entry,Settings} from './content';
import {firebaseConfig,siteRoot} from './firebase-config';
export function adminDb(){
 const projectId=firebaseConfig.projectId,clientEmail=process.env.FIREBASE_ADMIN_CLIENT_EMAIL,privateKey=process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g,'\n');
 if(!projectId||!clientEmail||!privateKey)return null;
 return getFirestore(getApps()[0]||initializeApp({credential:cert({projectId,clientEmail,privateKey})}));
}
type FirestoreValue={stringValue?:string;booleanValue?:boolean;integerValue?:string;doubleValue?:number;nullValue?:null;timestampValue?:string;mapValue?:{fields?:Record<string,FirestoreValue>};arrayValue?:{values?:FirestoreValue[]}};
type FirestoreDocument={name:string;fields?:Record<string,FirestoreValue>};
function decodeValue(value:FirestoreValue):unknown{
 if('stringValue'in value)return value.stringValue;
 if('booleanValue'in value)return value.booleanValue;
 if('integerValue'in value)return Number(value.integerValue);
 if('doubleValue'in value)return value.doubleValue;
 if('nullValue'in value)return null;
 if('timestampValue'in value)return value.timestampValue;
 if('mapValue'in value)return decodeFields(value.mapValue?.fields);
 if('arrayValue'in value)return (value.arrayValue?.values||[]).map(decodeValue);
 return null;
}
function decodeFields(fields:Record<string,FirestoreValue>={}){return Object.fromEntries(Object.entries(fields).map(([key,value])=>[key,decodeValue(value)]))}
async function publicRestData():Promise<{settings:Settings;entries:Entry[]}|null>{
 // Unauthenticated REST reads are governed by the project's Firestore Security Rules.
 // Use a filtered query, never an unrestricted collection fetch.
 const root='https://firestore.googleapis.com/v1/projects/'+encodeURIComponent(firebaseConfig.projectId)+'/databases/(default)/documents/'+siteRoot;
 const [get,list]=await Promise.all([
  fetch(root+'/siteSettings/public?key='+encodeURIComponent(firebaseConfig.apiKey),{cache:'no-store',signal:AbortSignal.timeout(4500)}),
  fetch(root+':runQuery?key='+encodeURIComponent(firebaseConfig.apiKey),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({structuredQuery:{from:[{collectionId:'content'}],where:{fieldFilter:{field:{fieldPath:'published'},op:'EQUAL',value:{booleanValue:true}}}}}),cache:'no-store',signal:AbortSignal.timeout(4500)})
 ]);
 if(!get.ok||!list.ok)return null;
 const settings=await get.json() as FirestoreDocument;
 const rows=await list.json() as {document?:FirestoreDocument}[];
 return {settings:{...defaultSettings,...decodeFields(settings.fields)},entries:rows.flatMap(r=>r.document?[{...decodeFields(r.document.fields),id:r.document.name.split('/').at(-1)} as Entry]:[]).filter(e=>e.published===true)};
}
export const publicData=cache(async ():Promise<{settings:Settings;entries:Entry[]}>=>{
 const initial={settings:defaultSettings,entries:seed.filter(x=>x.published)};
 try {
 const db=adminDb();
 if(!db)return await publicRestData()||initial;
 const [settings,list]=await Promise.all([db.doc(siteRoot+'/siteSettings/public').get(),db.collection(siteRoot+'/content').where('published','==',true).get()]);
 if(!settings.exists)return initial;
 return {settings:{...defaultSettings,...settings.data()},entries:list.docs.map(d=>({...d.data(),id:d.id} as Entry))};
 }catch(e){console.error('Public Firebase data unavailable; displaying initial content.');return initial}
});
