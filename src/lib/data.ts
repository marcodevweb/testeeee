import {demoPosts,defaultSettings,type Post,type SiteSettings} from './types';
const get=(k:string,fallback:string)=>{try{return localStorage.getItem(k)??fallback}catch{return fallback}};
export function getPosts():Post[]{try{const raw=localStorage.getItem('ad-posts');return JSON.parse(raw??JSON.stringify((window as any).__PUBLIC_POSTS__||demoPosts))}catch{return demoPosts}}
export function savePosts(posts:Post[]){localStorage.setItem('ad-posts',JSON.stringify(posts))}
export function getSettings():SiteSettings{try{const raw=localStorage.getItem('ad-settings');return {...defaultSettings,...((window as any).__PUBLIC_SETTINGS__||{}),...(raw?JSON.parse(raw):{})}}catch{return defaultSettings}}
export function saveSettings(v:SiteSettings){localStorage.setItem('ad-settings',JSON.stringify(v))}
export const mediaUrl=(p:string)=>p.startsWith('http')||p.startsWith('data:')||p.startsWith('blob:')?p:`/${p.replace(/^\//,'')}`;
