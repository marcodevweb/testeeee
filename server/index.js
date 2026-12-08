import express from 'express';
import multer from 'multer';
import fs from 'node:fs';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import sharp from 'sharp';
import {ROOT,db,selectPosts,savePosts,getSettings,putSettings} from './db.js';
import {allowAccessCheck,checkTrustedLocation,createAccessToken,sessionCookie,privateHeaders,accessSecret,verifyRequestAccess} from './access.js';
import {getTrustedLocation} from './geography.js';

const defaultSettings={name:'Aninha Delarosa',description:'Momentos, ideias e histórias em movimento.',profile:'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=128&h=128&q=80',logo:'',accent:'#f43c87',links:[],cta:'Acompanhe',seoTitle:'Aninha Delarosa — momentos em movimento.',seoDescription:'Prévia de histórias, momentos e ideias em movimento.',videoModalEnabled:true,videoModalImage:'',videoModalImageX:50,videoModalImageY:50,videoModalImageZoom:100,videoModalTitle:'Gostou dessa prévia?',videoModalText:'Tem mais histórias esperando por você. Continue explorando.',videoModalButton:'Ver novidades',videoModalUrl:'https://example.com'};
const exec=promisify(execFile),app=express(),port=Number(process.env.ADMIN_PORT||4178),uploads=path.join(ROOT,'media','originals'),processed=path.join(ROOT,'media','processed');
for(const d of [uploads,processed])fs.mkdirSync(d,{recursive:true});

app.use((req,res,next)=>{if(!['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress))return res.status(403).send('Local access only');next()});
app.use(express.json({limit:'8mb'}));
const storage=multer.diskStorage({destination:uploads,filename:(req,file,cb)=>cb(null,`${randomUUID()}${path.extname(file.originalname).toLowerCase()}`)});
const upload=multer({storage,limits:{fileSize:250*1024*1024,files:1},fileFilter:(req,file,cb)=>{const ok=/^image\/(jpeg|png|webp|avif)|^video\/(mp4|webm|quicktime)$/.test(file.mimetype);cb(ok?null:new Error('Formato inválido. Envie JPG, PNG, WebP, AVIF, MP4, WebM ou MOV.'),ok)}});

function applyPrivateHeaders(res){for(const [key,value] of Object.entries(privateHeaders()))res.setHeader(key,value)}
function protectedRequest(req,res){applyPrivateHeaders(res);const result=verifyRequestAccess(req);if(result.status==='allowed')return true;res.status(result.status==='unauthorized'?401:result.status==='unavailable'?503:403).json({error:'Acesso não autorizado.'});return false}
function sendMedia(req,res){const kind=req.params.kind,name=req.params.filename;if(!['processed','originals'].includes(kind)||name!==path.basename(name))return res.sendStatus(404);const file=path.join(ROOT,'media',kind,name);if(!file.startsWith(path.join(ROOT,'media')+path.sep))return res.sendStatus(404);res.setHeader('Cache-Control','private, no-store, max-age=0');res.sendFile(file,err=>{if(err&&!res.headersSent)res.sendStatus(err.statusCode||404)})}

app.post('/api/access/check',(req,res)=>{applyPrivateHeaders(res);if(req.method!=='POST')return res.sendStatus(405);try{accessSecret();if(!allowAccessCheck(req))return res.status(429).json({status:'unavailable'});const location=getTrustedLocation(req),result=checkTrustedLocation(req);if(result.status==='blocked'){res.setHeader('Set-Cookie',sessionCookie('',{clear:true}));return res.status(403).json({status:'blocked'})}if(result.status!=='allowed'){res.setHeader('Set-Cookie',sessionCookie('',{clear:true}));return res.status(503).json({status:'unavailable'})}res.setHeader('Set-Cookie',sessionCookie(createAccessToken(location)));return res.json({status:'allowed'})}catch{res.setHeader('Set-Cookie',sessionCookie('',{clear:true}));return res.status(503).json({status:'unavailable'})}});

app.get('/api/posts',(req,res)=>{if(!protectedRequest(req,res))return;res.json(selectPosts().filter(post=>post.published))});
app.get('/api/settings',(req,res)=>{if(!protectedRequest(req,res))return;res.json({...defaultSettings,...(getSettings()||{})})});
app.get('/api/links',(req,res)=>{if(!protectedRequest(req,res))return;let target='';const settings=getSettings()||defaultSettings;if(req.query.kind==='site'&&req.query.id==='primary')target=settings.links?.[0]||'';if(req.query.kind==='modal'){const post=selectPosts().find(item=>item.id===req.query.id&&item.published);target=settings.videoModalEnabled?settings.videoModalUrl:post?.modalUrl||''}try{const url=new URL(target);if(!['http:','https:'].includes(url.protocol))return res.sendStatus(404);res.setHeader('Cache-Control','private, no-store, max-age=0');return res.redirect(302,url.href)}catch{return res.sendStatus(404)}});

// Administrative routes exist only on this loopback-only editor server.
app.get('/api/admin/posts',(req,res)=>res.json(selectPosts()));app.put('/api/admin/posts',(req,res)=>{if(!Array.isArray(req.body)||req.body.length>500)return res.status(400).json({error:'Lista inválida.'});try{savePosts(req.body);res.json({ok:true})}catch(e){res.status(400).json({error:e.message})}});
app.get('/api/admin/settings',(req,res)=>res.json({...defaultSettings,...(getSettings()||{})}));app.put('/api/admin/settings',(req,res)=>{putSettings(req.body);res.json({ok:true})});
app.get('/api/admin/stats',(req,res)=>{const row=db.prepare(`SELECT COUNT(*) total,SUM(type='video') videos,SUM(type='photo') photos,SUM(published=1) published,SUM(published=0) drafts,SUM(size) storage FROM posts`).get();res.json({...row,storage:row.storage||0})});
app.post('/api/admin/upload',upload.single('file'),async(req,res)=>{if(!req.file)return res.status(400).json({error:'Nenhum arquivo recebido.'});try{const file=req.file,id=path.parse(file.filename).name;let relative=`media/originals/${file.filename}`,cover='';if(file.mimetype.startsWith('image/')){const output=`${id}.webp`;await sharp(file.path).rotate().resize({width:2160,height:3840,fit:'inside',withoutEnlargement:true}).webp({quality:88,effort:5}).toFile(path.join(processed,output));relative=`media/processed/${output}`}else{const ffmpeg=process.env.FFMPEG_PATH||'ffmpeg';try{await exec(ffmpeg,['-y','-i',file.path,'-vf','scale=w=min(1080\\,iw):h=-2','-c:v','libx264','-preset','fast','-crf','23','-c:a','aac','-b:a','128k','-movflags','+faststart',path.join(processed,`${id}.mp4`)],{timeout:600000});relative=`media/processed/${id}.mp4`;try{await exec(ffmpeg,['-y','-ss','00:00:01','-i',path.join(processed,`${id}.mp4`),'-frames:v','1',path.join(processed,`${id}-cover.jpg`)],{timeout:60000});cover=`media/processed/${id}-cover.jpg`}catch{}}catch{relative=`media/originals/${file.filename}`}}res.json({url:relative,cover,size:file.size,name:file.originalname})}catch(e){res.status(500).json({error:`Falha ao processar mídia: ${e.message}`})}});
app.get('/api/admin/media/:kind/:filename',sendMedia);
app.post('/api/admin/export',(req,res)=>{const proc=execFile(process.execPath,[path.join(ROOT,'server','export.js')],{cwd:ROOT});let out='';proc.stdout.on('data',d=>out+=d);proc.stderr.on('data',d=>out+=d);proc.on('close',async code=>{if(code!==0)return res.status(500).json({error:out||'Exportação falhou.'});const hook=process.env.DEPLOY_HOOK_URL;if(hook){try{const response=await fetch(hook,{method:'POST'});if(!response.ok)return res.status(502).json({error:`Exportado, mas o deploy hook respondeu HTTP ${response.status}.`});return res.json({ok:true,count:selectPosts().filter(p=>p.published).length,output:out,deployment:'started'})}catch(e){return res.status(502).json({error:`Exportado, mas não foi possível chamar o deploy hook: ${e.message}`})}}res.json({ok:true,count:selectPosts().filter(p=>p.published).length,output:out,deployment:'not-configured'})})});
app.get('/api/admin/backup',(req,res)=>{const dest=path.join(ROOT,'data','backups');fs.mkdirSync(dest,{recursive:true});const target=path.join(dest,`backup-${new Date().toISOString().replace(/[:.]/g,'-')}.zip`);exec('powershell.exe',['-NoProfile','-Command',`Compress-Archive -Force -Path '${path.join(ROOT,'data','aninha.sqlite')}' ,'${path.join(ROOT,'media','originals')}' ,'${path.join(ROOT,'media','processed')}' -DestinationPath '${target}'`]).then(()=>res.download(target)).catch(e=>res.status(500).json({error:e.message}))});

app.get('/media/:kind/:filename',(req,res)=>{if(!protectedRequest(req,res))return;sendMedia(req,res)});
app.all(['/posts.json','/settings.json'],(req,res)=>{applyPrivateHeaders(res);res.sendStatus(404)});
app.use(express.static(path.join(ROOT,'dist'),{index:false,fallthrough:true}));app.get(/.*/,(req,res)=>res.sendFile(path.join(ROOT,'dist','index.html')));
app.use((err,req,res,next)=>{res.status(err instanceof multer.MulterError?413:400).json({error:err.message||'Não foi possível processar a solicitação.'})});
app.listen(port,'127.0.0.1',()=>console.log(`Aninha Delarosa Admin disponível em http://127.0.0.1:${port}/#admin`));
