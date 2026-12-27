'use strict'
// Keep the v0.2 database and original numeric session key. Index rows are lightweight.
let activeId=1,revision=0,serial=Promise.resolve(),dirty=0,stored=0,sectionName='events',archived=false,working=false
const meta=id=>'meta:'+id
const uid=()=>Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')
const make=(tag,content,cls)=>{let el=document.createElement(tag);if(content!=null)el.textContent=content;if(cls)el.className=cls;return el}
function read(key,all=false){
 return new Promise((resolve,reject)=>{
  const store=db.transaction('session').objectStore('session')
  const request=all?store.getAll(IDBKeyRange.bound(key,key+'~')):store.get(key)
  request.onsuccess=()=>resolve(request.result)
  request.onerror=()=>reject(request.error)
 })
}
function write(fn){
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('session','readwrite')
  tx.oncomplete=()=>resolve()
  tx.onabort=()=>reject(tx.error||Error('Project changed in another window. Reopen the app.'))
  try{fn(tx.objectStore('session'),tx)}catch(e){tx.abort();reject(e)}
 })
}
function snapshot(){
 return {photos:photos.map(({im,...p})=>({...p,file:p.file.slice(0,p.file.size,p.file.type)})),
 frame:frame&&{name:frame.name,file:frame.file.slice(0,frame.file.size,frame.file.type)},windows,jobs,slots,index,mode,stock:$('stock').selectedIndex,event:$('eventName').value.trim()||'Untitled event',guide}
}
function summary(id,d,rev){
 return {id,rev,name:d.event,updated:Date.now(),count:d.photos.length,pending:d.jobs.filter(j=>!j.done).length,thumb:d.photos[0]?.thumb,mode:d.mode}
}
function queueSave(){
 dirty++;clearTimeout(saveTimer);$('saveState').textContent='Saving…';saveTimer=setTimeout(commit,400)
}
function commit(){
 clearTimeout(saveTimer)
 if(!ready||!db)return Promise.resolve(false)
 serial=serial.then(async()=>{
  if(stored===dirty)return true
  const stamp=dirty,id=activeId,d=snapshot(),m=summary(id,d,revision+1)
  await write((s,tx)=>{
   const q=s.get(meta(id))
   q.onsuccess=()=>{
    if((q.result?.rev||0)!==revision||q.result?.archived){tx.abort();return}
    try{s.put(d,id);s.put(m,meta(id));s.put(id,'active')}catch{tx.abort()}
   }
  })
  revision=m.rev;stored=stamp
  if(stored===dirty)$('saveState').textContent='Saved locally'
  return true
 }).catch(e=>{$('saveState').textContent='Save failed';message(e.name==='QuotaExceededError'?'Storage full. Keep this window open.':'Save failed. Check device storage and use only one window.');return false})
 return serial
}
function message(t){if($('manager').open)$('feedback').textContent=t;else note(t)}
function lock(value){
 switching=value;document.body.classList.toggle('loading',value);document.body.inert=value
}
async function hydrate(d){
 const loaded=[]
 try{
  for(const p of d.photos)loaded.push({...p,im:await decode(p.file,1800)})
  const overlay=d.frame?{...d.frame,im:await decode(d.frame.file)}:null
  return {loaded,overlay}
 }catch(e){loaded.forEach(p=>p.im.close());throw e}
}
function applyProject(id,d,m,assets){
 stop();drag=null;photos.forEach(p=>p.im.close());frame?.im.close()
 photos=assets.loaded;frame=assets.overlay;activeId=id;revision=m.rev
 mode=d.mode;windows=d.windows;slots=d.slots;jobs=d.jobs;guide=d.guide
 $('eventName').value=d.event;$('stock').selectedIndex=d.stock;$('filter').selectedIndex=0
 $('guide').classList.toggle('active',guide);$('paper').textContent=''
 layout();index=Math.min(d.index||0,slots.length-1);sync()
 dirty=stored=0;$('saveState').textContent='Saved locally'
}
async function switchTo(id,freshData){
 if(loadingFiles||busy)throw Error('Wait for photo import to finish.')
 lock(true)
 try{
  if(!await commit())return
  let d=freshData||await read(id),m=freshData?summary(id,d,1):await read(meta(id))
  if(!d||!m||m.archived)throw Error('This event is unavailable.')
  const assets=await hydrate(d)
  await write((s,tx)=>{
   if(freshData){s.add(d,id);s.add(m,meta(id))}
   else{const r=s.get(meta(id));r.onsuccess=()=>{if(r.result?.rev!==m.rev||r.result.archived)tx.abort()}}
   s.put(id,'active')
  })
  applyProject(id,d,m,assets);$('manager').close();showPanel('preview')
 }finally{lock(false)}
}
async function createEvent(copy){
 const title=$('newName').value.trim()||(copy?$('eventName').value.trim()+' copy':'')
 if(!title)throw Error('Enter an event name first.')
 let d=copy?snapshot():{photos:[],jobs:[],slots:[],mode:0,index:0,stock:$('stock').selectedIndex,guide:false,windows:[],frame:null}
 d.event=title.slice(0,90)
 await switchTo('project:'+uid(),d)
}
async function manage(m,remove=false){
 if(m.id===activeId)throw Error('Open another event first.')
 if(remove&&!confirm('Permanently delete “'+m.name+'” and its local photos and print queue?'))return
 await write((s,tx)=>{
  const q=s.get(meta(m.id))
  q.onsuccess=()=>{
   if(q.result?.rev!==m.rev){tx.abort();return}
   if(remove&&m.archived){s.delete(m.id);s.delete(meta(m.id))}
   else s.put({...m,archived:!m.archived,rev:m.rev+1},meta(m.id))
  }
 })
 await renderManager()
}
async function keepFrame(){
 if(!frame)throw Error('Choose a PNG frame first.')
 const name=prompt('Frame name',frame.name.replace(/\.png$/i,''))
 if(!name?.trim())return
 const t=canvas(160,160),scale=Math.min(160/frame.im.width,160/frame.im.height)
 const w=frame.im.width*scale,h=frame.im.height*scale
 t.getContext('2d').drawImage(frame.im,(160-w)/2,(160-h)/2,w,h)
 const id='art:'+uid(),m={id,mode,name:name.trim().slice(0,90),windows,thumb:t.toDataURL(),updated:Date.now()}
 await write(s=>{s.add(m,id);s.add(frame.file.slice(0,frame.file.size,frame.file.type),'blob:'+id)})
 note('Frame saved to the library')
}
async function useFrame(m){
 if((m.mode!==mode||m.windows.length!==windows.length)&&slots.some(Boolean)&&!confirm('Apply the '+formats[m.mode]+' layout? Slots that no longer fit will be cleared. Photos stay in the tray.'))return
 const file=await read('blob:'+m.id)
 if(!file)throw Error('Frame unavailable.')
 const im=await decode(file)
 mode=m.mode;windows=m.windows;frame?.im.close();frame={im,file,name:m.name};layout()
 $('manager').close();showPanel('preview')
}
async function run(fn){
 if(working)return
 working=true
 try{if(!db||!ready)throw Error('Local storage unavailable.');await fn()}
 catch(e){message(e.message||'Could not complete this action.')}
 finally{working=false}
}
function action(parent,title,fn,cls=''){
 const el=make('button',title,'tiny '+cls);el.onclick=()=>run(fn);parent.append(el)
}
let renderId=0
async function renderManager(){
 const cycle=++renderId,isArt=sectionName==='frames',q=$('query').value.toLowerCase().trim()
 const rows=(await read(isArt?'art:':'meta:',true)).filter(m=>(isArt||!!m.archived===archived)&&m.name.toLowerCase().includes(q)).sort((a,b)=>b.updated-a.updated)
 if(cycle!==renderId)return
 $('viewArchive').textContent=archived?'Active events':'Archived'
 const target=$('entries');target.textContent=''
 $('feedback').textContent=rows.length?'':q?'No matches.':isArt?'Import a PNG in Print setup, then choose Save frame.':archived?'No archived events.':'No events.'
 for(const m of rows){
  const active=m.id===activeId,card=make('div',null,'entry'+(active?' current':''))
  let icon=make('span',m.name.slice(0,1).toUpperCase(),'monogram')
  if(m.thumb){icon=make('img');icon.src=m.thumb;icon.alt='';if(isArt)icon.className='frameArt'}
  const info=make('div',null,'details'),actions=make('div',null,'row')
  info.append(make('strong',m.name),make('small',formats[m.mode]+' · '+(isArt?m.windows.length+' windows':m.count+' photos · '+m.pending+' queued')),make('small',new Date(m.updated).toLocaleString()))
  if(isArt){
   action(actions,'Apply',()=>useFrame(m),'primary')
   action(actions,'Remove',async()=>{if(confirm('Remove this library frame? Saved projects keep their copies.')){await write(s=>{s.delete(m.id);s.delete('blob:'+m.id)});await renderManager()}})
  }else if(active)actions.append(make('strong','Current'))
  else if(archived){action(actions,'Restore',()=>manage(m));action(actions,'Delete',()=>manage(m,true),'danger')}
  else{action(actions,'Open',()=>switchTo(m.id),'primary');action(actions,'Archive',()=>manage(m))}
  card.append(icon,info,actions);target.append(card)
 }
}
async function openManager(isArt){
 if(loadingFiles||busy)throw Error('Wait for photo import to finish.')
 if(!await commit())return
 sectionName=isArt?'frames':'events';archived=false
 $('query').value='';$('newName').value=''
 $('managerTitle').textContent=isArt?'Frame library':'Event projects'
 $('context').textContent=isArt?'Shared across events on this device. Applying a frame selects its print layout.':'Saved in this browser. A copy includes photos, edits and the print queue. Switching stops folder watching.'
 $('createRow').hidden=$('viewArchive').hidden=isArt
 $('manager').showModal();await renderManager()
}
on('events',()=>run(()=>openManager(false)))
on('library',()=>run(()=>openManager(true)))
on('keep',()=>run(keepFrame))
on('exitManager',()=>{if(!working)$('manager').close()})
on('create',()=>run(()=>createEvent(false)))
on('copy',()=>run(()=>createEvent(true)))
on('viewArchive',()=>run(async()=>{archived=!archived;$('query').value='';await renderManager()}))
$('query').oninput=()=>renderManager().catch(()=>message('Could not read library.'))
$('eventName').oninput=save
$('eventName').onchange=()=>{$('eventName').value=$('eventName').value.trim()||'Untitled event';save()}
window.onpagehide=()=>{if(ready)commit()}
async function startProjects(){
 lock(true)
 try{
  db=await new Promise((resolve,reject)=>{
   const req=indexedDB.open('eligio-eventprint-v1',1)
   req.onupgradeneeded=()=>req.result.createObjectStore('session')
   req.onerror=()=>reject(req.error);req.onsuccess=()=>resolve(req.result)
  })
  const id=await read('active')||1,d=await read(id)
  if(d){
   const assets=await hydrate(d)
   let m=await read(meta(id))
   if(!m){m=summary(id,d,1);await write(s=>{s.add(m,meta(id));s.put(id,'active')})}
   applyProject(id,d,m,assets)
  }
  ready=true
  if(!d){queueSave();await commit()}
 }catch(e){db=null;$('saveState').textContent='Storage unavailable';note('Local session could not open. Existing records were left in place.')}
 finally{lock(false)}
}
startProjects()
