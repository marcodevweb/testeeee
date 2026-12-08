import {defaultSettings,type Post,type SiteSettings} from './types';
const get=(k:string,fallback:string)=>{try{return localStorage.getItem(k)??fallback}catch{return fallback}};
export function getPosts():Post[]{try{const raw=localStorage.getItem('ad-posts');return JSON.parse(raw??'[]')}catch{return []}}
export function savePosts(posts:Post[]){localStorage.setItem('ad-posts',JSON.stringify(posts))}
export function getSettings():SiteSettings{try{const raw=localStorage.getItem('ad-settings');return {...defaultSettings,...(raw?JSON.parse(raw):{})}}catch{return defaultSettings}}
export function saveSettings(v:SiteSettings){localStorage.setItem('ad-settings',JSON.stringify(v))}
export const mediaUrl=(p:string)=>{if(p.startsWith('http')||p.startsWith('data:')||p.startsWith('blob:'))return p;const localAdmin=typeof location!=='undefined'&&['localhost','127.0.0.1','::1'].includes(location.hostname)&&location.hash==='#admin';const path=p.replace(/^\//,'');return localAdmin&&/^media\/(processed|originals)\//.test(path)?`/api/admin/${path}`:`/${path}`};
