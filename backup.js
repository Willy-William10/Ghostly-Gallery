const keys=[
  'ghostly_user_profile_v1','ghostly.activity.v1','ghostly.favorites.guest.v1',
  'ghostly.appearance.v2','ghostly.theme.registry.v1','ghostly.theme.v1','ghostly.sound-effects.v1'
];
function downloadBackup(){
  const data={};
  for(const key of keys){
    const value=localStorage.getItem(key);
    if(value!==null)data[key]=value;
  }
  const blob=new Blob([JSON.stringify({format:'ghostly-gallery-backup',version:1,data},null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=url;link.download='ghostly-gallery-backup.json';link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function readBackup(text){
  const backup=JSON.parse(text);
  if(backup?.format!=='ghostly-gallery-backup'||backup.version!==1||!backup.data||typeof backup.data!=='object'){
    throw new Error('Choose a Ghostly Gallery backup file.');
  }
  const profile=JSON.parse(backup.data.ghostly_user_profile_v1||'null');
  if(!profile?.hasCompletedOnboarding||typeof profile.username!=='string'||!profile.username.trim()){
    throw new Error('This backup does not contain a completed Gallery profile.');
  }
  for(const key of keys){
    if(key in backup.data&&typeof backup.data[key]!=='string')throw new Error('The backup contains an invalid value.');
    if(key in backup.data&&['ghostly_user_profile_v1','ghostly.activity.v1','ghostly.favorites.guest.v1','ghostly.appearance.v2'].includes(key)){
      JSON.parse(backup.data[key]);
    }
  }
  return backup.data;
}
export function bindBackupControls(){
  for(const area of document.querySelectorAll('[data-gallery-backup]')){
    const file=area.querySelector('[data-backup-file]'),status=area.querySelector('[data-backup-status]');
    area.querySelector('[data-backup-export]')?.addEventListener('click',()=>{
      try{downloadBackup();status.textContent='Backup downloaded.'}
      catch{status.textContent='Could not create the backup.'}
    });
    area.querySelector('[data-backup-import]').addEventListener('click',()=>file.click());
    file.addEventListener('change',async()=>{
      const selected=file.files[0];file.value='';if(!selected)return;
      try{
        const data=readBackup(await selected.text());
        if(!confirm('Restore this backup? It will replace the Gallery data in this browser.'))return;
        const previous=Object.fromEntries(keys.map(key=>[key,localStorage.getItem(key)]));
        try{
          for(const key of keys){
            if(key in data)localStorage.setItem(key,data[key]);
            else localStorage.removeItem(key);
          }
        }catch(error){
          for(const key of keys){
            if(previous[key]===null)localStorage.removeItem(key);
            else localStorage.setItem(key,previous[key]);
          }
          throw error;
        }
        sessionStorage.removeItem('ghostly.tutorial.pending');
        location.replace('index.html');
      }catch(error){status.textContent=error.message||'Could not restore the backup.'}
    });
  }
}
