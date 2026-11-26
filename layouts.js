/* ZENZEE: four independent Free Fire / BGMI-style HUD presets.
   Existing AURORA player controls and original visual design are retained. */
(()=>{
 'use strict';
 const KEY='zenzee-hud-layouts-v1';
 const $=id=>document.getElementById(id);
 const controls=()=>Array.from(document.querySelectorAll('.control'));
 const defaults=()=>{const d={};controls().forEach(b=>d[b.id]={left:b.style.left,top:b.style.top,right:b.style.right,bottom:b.style.bottom,width:b.style.width,height:b.style.height,opacity:b.style.opacity,display:b.classList.contains('hidden')?'none':'flex'});return d};
 let state;
 try{state=JSON.parse(localStorage.getItem(KEY)||'null')}catch(_){state=null}
 if(!state||!Array.isArray(state.slots)||state.slots.length!==4){
   state={active:0,slots:[
    {name:'Normal',data:null},{name:'Cinema',data:null},{name:'Compact',data:null},{name:'My Style',data:null}
   ]};
 }
 const persist=()=>localStorage.setItem(KEY,JSON.stringify(state));
 const baseline=(()=>{const d={};controls().forEach(b=>d[b.id]={left:b.style.left,top:b.style.top,right:b.style.right,bottom:b.style.bottom,width:b.style.width,height:b.style.height,opacity:b.style.opacity,display:b.classList.contains('hidden')?'none':'flex'});return d})();
 const apply=data=>{if(!data)return;controls().forEach(b=>{const v=data[b.id];if(!v)return;['left','top','right','bottom','width','height','opacity'].forEach(k=>{if(v[k]!==undefined)b.style[k]=v[k]});if(v.display==='none')b.classList.add('hidden');else if(v.display==='flex')b.classList.remove('hidden')})};
 const panel=document.createElement('section');
 panel.className='panel'; panel.id='zenzeeLayoutsPanel';
 panel.innerHTML=`<h2>🎮 ZENZEE HUD Layouts</h2><p class="hint">4 independent control layouts — select, rename, save or reset.</p><div class="zenzee-slot-grid" role="group" aria-label="Choose HUD layout">${state.slots.map((s,i)=>`<button type="button" class="tool zenzee-slot" data-slot="${i}"><b>Layout ${i+1}</b><span class="zenzee-slot-name"></span></button>`).join('')}</div><div class="row" style="margin-top:10px"><button class="action" id="zenzeeSave">▣ Save Active Layout</button><button class="action secondary" id="zenzeeRename">✎ Rename</button></div><div class="row" style="margin-top:8px"><button class="action secondary" id="zenzeeReset">↻ Reset Active</button><button class="action ghost" id="zenzeeCopy">▣ Copy to…</button></div><p class="hint" id="zenzeeLayoutStatus" aria-live="polite"></p>`;
 const oldPanel=document.querySelector('aside.panel');
 if(oldPanel) oldPanel.parentNode.insertBefore(panel,oldPanel.nextSibling); else document.querySelector('main')?.append(panel);
 const status=msg=>{const el=$('zenzeeLayoutStatus');if(el)el.textContent=msg;const old=$('status');if(old)old.textContent=msg};
 const render=()=>{panel.querySelectorAll('.zenzee-slot').forEach((b,i)=>{b.classList.toggle('active',i===state.active);b.querySelector('.zenzee-slot-name').textContent=state.slots[i].name+(state.slots[i].data?' ✓':' • Empty')})};
 const activate=i=>{state.active=i;apply(state.slots[i].data||baseline);persist();render();status(`Layout ${i+1} — ${state.slots[i].name} active`)};
 panel.querySelectorAll('.zenzee-slot').forEach(b=>b.addEventListener('click',()=>activate(Number(b.dataset.slot))));
 $('zenzeeSave').onclick=()=>{state.slots[state.active].data=defaults();persist();render();status(`Layout ${state.active+1} saved on this device ✓`)};
 $('zenzeeRename').onclick=()=>{const slot=state.slots[state.active];const name=prompt('Is Layout ka naya naam likho:',slot.name);if(name===null)return;const clean=name.trim().slice(0,24);if(!clean){status('Naam khaali nahi ho sakta');return}slot.name=clean;persist();render();status('Layout renamed ✓')};
 $('zenzeeReset').onclick=()=>{if(!confirm(`Layout ${state.active+1} ko default position par reset karein?`))return;state.slots[state.active].data=null;persist();location.reload()};
 $('zenzeeCopy').onclick=()=>{const raw=prompt('Kis Layout number mein copy karein? (1–4)',String((state.active+1)%4+1));if(raw===null)return;const n=Number(raw);if(!Number.isInteger(n)||n<1||n>4||n-1===state.active){status('1 se 4 tak doosra slot number dein');return}state.slots[n-1].data=defaults();persist();render();status(`Current layout copied to Layout ${n} ✓`)};
 // Override legacy single-layout Save/Reset handlers while leaving the editor's drag/resize logic untouched.
 if($('save'))$('save').onclick=()=>$('zenzeeSave').click();
 if($('reset'))$('reset').onclick=()=>$('zenzeeReset').click();
 // Apply the selected saved HUD after the original AURORA setup has initialized its controls.
 const active=state.slots[state.active]; if(active?.data)apply(active.data);
 persist();render();
})();
