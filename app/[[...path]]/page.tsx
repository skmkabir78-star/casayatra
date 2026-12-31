import {publicData} from '../../lib/server';
import {entryPath,resolve,fixedRoutes} from '../../lib/content';
import Site from '../../components/Site';
import {notFound} from 'next/navigation';
import type {Metadata} from 'next';
export const dynamic='force-dynamic';
const titles:Record<string,string>={'/':'Your perfect trip, our priority','/tours':'Explore Tours','/packages':'Travel Packages','/upcoming-tours':'Upcoming Tours'};
export async function generateMetadata({params}:{params:Promise<{path?:string[]}>}):Promise<Metadata>{
 const path='/'+((await params).path||[]).join('/');const {entries,settings}=await publicData();const e=resolve(path,entries);const title=e?.seoTitle||e?.title||titles[path]||'Page not found';const description=e?.seoDescription||e?.description||settings.subheading;const base=process.env.NEXT_PUBLIC_SITE_URL;return {title,description,alternates:base?{canonical:new URL(path,base)}:undefined,openGraph:{title,description,images:e?.image?.startsWith('/')&&base?[new URL(e.image,base).href]:undefined},robots:{index:!!e||fixedRoutes.includes(path)}};
}
export default async function Page({params}:{params:Promise<{path?:string[]}>}){const path='/'+((await params).path||[]).join('/');const data=await publicData();if(!fixedRoutes.includes(path)&&!resolve(path,data.entries))notFound();return <Site initial={data} path={path}/>}
