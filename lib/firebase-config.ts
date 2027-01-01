// Firebase Web app identifiers are public client configuration, not admin credentials.
// Any deployment may override them with NEXT_PUBLIC_FIREBASE_* environment variables.
export const firebaseConfig={
 apiKey:process.env.NEXT_PUBLIC_FIREBASE_API_KEY||"AIzaSyArtGkFwuHzDT5rwu_bDLkvhikmXE0DxQg",
 authDomain:process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN||"affiliate-7e847.firebaseapp.com",
 projectId:process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID||"affiliate-7e847",
 appId:process.env.NEXT_PUBLIC_FIREBASE_APP_ID||"1:317322046640:web:a986959b322c0406f8df75",
 messagingSenderId:process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID||"317322046640"
};
// Keep this travel site's data separate from other applications in the same Firebase project.
export const siteRoot='casayatra/site';
