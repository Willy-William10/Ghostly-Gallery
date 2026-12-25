export const PREFERENCE_CHOICES={
  categories:['Abstract','Animals','Anime','Architecture','Art','Gaming','Holidays','Landscapes','Minimal','Music','Nature','Retro','Space','Sports','Technology'],
  styles:['Minimal','Cinematic','3D','Illustration','Pixel Art','Photography','Vector','Anime','Painterly','Geometric','Retro','Vaporwave','Cyberpunk','Fantasy','Hand Drawn'],
  types:[['Desktop wallpapers','desktop-wallpapers'],['Phone wallpapers','phone-wallpapers'],['Mouse cursors','mouse-cursors'],['Icon packs','icon-packs']]
};
export function renderPreferenceChoices(container,items,name,selected=[]){
  container.replaceChildren();
  for(const item of items){
    const [label,value]=Array.isArray(item)?item:[item,item];
    const row=document.createElement('label'),input=document.createElement('input'),text=document.createElement('span');
    input.type='checkbox';input.name=name;input.value=value;input.checked=selected.includes(value);
    text.textContent=label;row.append(input,text);container.append(row);
  }
}
let dialog,save;
export function openPreferences(profile,onSave){
  if(!dialog){
    dialog=document.createElement('dialog');dialog.className='app-dialog preferences-dialog';
    dialog.setAttribute('aria-labelledby','preferences-title');
    dialog.innerHTML=`<form class="preferences-form">
      <header><div><p class="eyebrow">YOUR GALLERY</p><h2 id="preferences-title">Edit preferences</h2></div></header>
      <fieldset><legend>What you enjoy</legend><p>Choose categories and styles for your recommendations.</p>
        <h3>Categories</h3><div class="preference-choices" data-choices="categories"></div>
        <h3>Styles</h3><div class="preference-choices" data-choices="styles"></div>
      </fieldset>
      <fieldset><legend>What you would like to find</legend><div class="preference-choices" data-choices="types"></div></fieldset>
      <footer><button class="button-secondary" type="button" data-cancel>Cancel</button><button class="button-primary" type="submit">Save preferences</button></footer>
    </form>`;
    document.body.append(dialog);
    dialog.querySelector('[data-cancel]').addEventListener('click',()=>dialog.close());
    dialog.querySelector('form').addEventListener('submit',event=>{
      event.preventDefault();const data=new FormData(event.currentTarget);
      save({preferredCategories:data.getAll('category'),preferredStyles:data.getAll('style'),preferredAssetTypes:data.getAll('assetType')});
      dialog.close();
    });
  }
  save=onSave;
  for(const [id,items] of Object.entries(PREFERENCE_CHOICES)){
    renderPreferenceChoices(dialog.querySelector('[data-choices="'+id+'"]'),items,
      ({categories:'category',styles:'style',types:'assetType'})[id],
      ({categories:profile.preferredCategories,styles:profile.preferredStyles,types:profile.preferredAssetTypes})[id]||[]);
  }
  dialog.showModal();
}
