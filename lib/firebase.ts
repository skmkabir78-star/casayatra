import {initializeApp,getApps,getApp} from 'firebase/app';
import {getAuth} from 'firebase/auth';
import {getFirestore} from 'firebase/firestore';
import {firebaseConfig} from './firebase-config';
export const configured=Boolean(firebaseConfig.apiKey&&firebaseConfig.authDomain&&firebaseConfig.projectId&&firebaseConfig.appId);
export const app=configured?(getApps().length?getApp():initializeApp(firebaseConfig)):null;
export const db=app?getFirestore(app):null;
export const auth=app?getAuth(app):null;
