import {publicData} from '../lib/server';
import {fixedRoutes,entryPath} from '../lib/content';
export const dynamic='force-dynamic';
export default async function sitemap(){const base=process.env.NEXT_PUBLIC_SITE_URL;if(!base)return [];const {entries}=await publicData();return [...new Set([...fixedRoutes,...entries.filter(e=>['page','category','tour','package','departure'].includes(e.kind)).map(entryPath)])].map(p=>({url:new URL(p,base).href}))}
