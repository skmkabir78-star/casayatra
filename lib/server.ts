import 'server-only';
import {getApps,initializeApp,cert} from 'firebase-admin/app';
import {getFirestore} from 'firebase-admin/firestore';
import {defaultSettings,seed,Entry,Settings} from './content';
export function adminDb(){
 const projectId=process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,clientEmail=process.env.FIREBASE_ADMIN_CLIENT_EMAIL,privateKey=process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g,'\n');
 if(!projectId||!clientEmail||!privateKey)return null;
 return getFirestore(getApps()[0]||initializeApp({credential:cert({projectId,clientEmail,privateKey})}));
}
export async function publicData():Promise<{settings:Settings;entries:Entry[]}>{
 const db=adminDb();
 if(!db)return {settings:defaultSettings,entries:seed.filter(x=>x.published)};
 try {
 const [settings,list]=await Promise.all([db.doc('siteSettings/public').get(),db.collection('content').where('published','==',true).get()]);
 if(!settings.exists)return {settings:defaultSettings,entries:seed.filter(x=>x.published)};
 return {settings:{...defaultSettings,...settings.data()},entries:list.docs.map(d=>({...d.data(),id:d.id} as Entry))};
 }catch(e){console.error('Public data fetch failed',e instanceof Error?e.message:'');return {settings:defaultSettings,entries:seed.filter(x=>x.published)}}
}
