function showPanel(view){
 document.body.dataset.panel=view
 document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===view))
 resize()
}
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>showPanel(b.dataset.view)
let promptEvent,available=false
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone
function updateStatus(){
 $('network').textContent=location.protocol==='file:'?'Local file':available?(navigator.onLine?'● Offline ready':'● Working offline'):(navigator.onLine?'Online · offline cache pending':'Offline · cache unconfirmed')
 $('install').hidden=!!standalone()
}
addEventListener('online',updateStatus)
addEventListener('offline',updateStatus)
addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e})
addEventListener('appinstalled',()=>{$('install').hidden=true;promptEvent=null})
on('install',async()=>{
 if(promptEvent){let e=promptEvent;promptEvent=null;try{await e.prompt();await e.userChoice;return}catch{}}
 $('instructions').textContent=location.protocol==='file:'?'Installation requires the published HTTPS site. You can still use this local copy directly.':/iPad|iPhone/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1?'In Safari, tap Share, then Add to Home Screen and Add.':'Use the install icon in the address bar or the Install app option in the Edge or Chrome menu. If already installed, launch it from your apps.'
 $('installInfo').showModal()
})
updateStatus()
if(location.protocol!=='file:'&&'serviceWorker' in navigator){
 navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{available=true;updateStatus()}).catch(()=>{$('network').textContent='Offline setup unavailable'})
}else if(location.protocol!=='file:')$('network').textContent='Offline setup unavailable'
document.addEventListener('visibilitychange',()=>{if(document.hidden&&ready){clearTimeout(saveTimer);commit()}})
if(!window.showDirectoryPicker)$('watch').hidden=true
