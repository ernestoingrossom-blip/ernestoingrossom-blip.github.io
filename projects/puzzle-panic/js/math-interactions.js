(()=>{
 'use strict';
 const n=8,N=64, u=[1,1,0,1,1,0,1,1];
 const get=id=>document.getElementById(id);
 const zeros=()=>Array(N).fill(0);
 function toggleAt(a,index){const r=Math.floor(index/n),c=index%n;for(let i=Math.max(0,r-1);i<=Math.min(7,r+1);i++)for(let j=Math.max(0,c-1);j<=Math.min(7,c+1);j++)a[i*8+j]^=1;return a;}
 function makeCell(index,interactive,label){const node=document.createElement(interactive?'button':'span');node.className='mp-cell';if(interactive){node.type='button';node.setAttribute('aria-label',label||('Row '+(Math.floor(index/8)+1)+', column '+(index%8+1)));}else node.setAttribute('aria-hidden','true');return node;}
 function setGrid(id,interactive,handler){const el=get(id);if(!el)return;el.replaceChildren(...Array.from({length:N},(_,i)=>{const c=makeCell(i,interactive);if(interactive)c.addEventListener('click',()=>handler(i));return c;}));}
 function paintGrid(id,on,press=-1){const el=get(id);[...el.children].forEach((node,i)=>{node.classList.toggle('is-on',Boolean(on[i])&&i!==press);node.classList.toggle('is-press',i===press);if(node.tagName==='BUTTON')node.setAttribute('aria-pressed',String(Boolean(on[i])));});}
 // A playful, purely decorative board illustrating an 8 x 8 configuration.
 const art='0011100010111011010011101110001100110110011101011000110100011010';
 get('mp-art-grid').replaceChildren(...Array.from(art,ch=>{const cell=document.createElement('span');if(ch==='1')cell.className='on';return cell;}));
 let press=3*8+3;
 function updatePress(){const a=zeros(),eff=zeros();a[press]=1;toggleAt(eff,press);paintGrid('mp-press-grid',a,press);paintGrid('mp-effect-grid',eff);get('mp-picked-label').textContent='('+(Math.floor(press/8)+1)+', '+(press%8+1)+')';const affected=eff.reduce((s,b)=>s+b,0);get('mp-affected-count').textContent=affected+' squares change.';for(const btn of document.querySelectorAll('[data-mp-preset]')){const v=btn.dataset.mpPreset;const selected=(v==='center'&&press===27)||(v==='corner'&&press===0)||(v==='edge'&&press===3);btn.setAttribute('aria-pressed',String(selected));}}
 setGrid('mp-press-grid',true,i=>{press=i;updatePress()});setGrid('mp-effect-grid',false,()=>{});
 document.querySelectorAll('[data-mp-preset]').forEach(btn=>btn.addEventListener('click',()=>{press={center:27,corner:0,edge:3}[btn.dataset.mpPreset];updatePress();}));updatePress();
 // B8: number matrix and its selected column.
 const bRoot=get('mp-b8');const corner=document.createElement('span');corner.className='mp-b-index';corner.textContent='B₈';bRoot.appendChild(corner);
 const headers=[];const cells=[];
 for(let j=0;j<8;j++){const button=document.createElement('button');button.type='button';button.textContent=String(j+1);button.setAttribute('aria-label','Show column '+(j+1));button.addEventListener('click',()=>updateColumn(j));bRoot.appendChild(button);headers.push(button);}
 for(let i=0;i<8;i++){const index=document.createElement('span');index.className='mp-b-index';index.textContent=String(i+1);bRoot.appendChild(index);for(let j=0;j<8;j++){const val=Math.abs(i-j)<=1?1:0;const item=document.createElement('span');item.className='mp-b-entry'+(val?' one':'');item.textContent=String(val);bRoot.appendChild(item);cells.push({el:item,row:i,col:j});}}
 function updateColumn(j){headers.forEach((el,k)=>{el.classList.toggle('is-picked',k===j);el.setAttribute('aria-pressed',String(k===j));});cells.forEach(({el,col})=>el.classList.toggle('is-picked',col===j));const rows=Array.from({length:8},(_,i)=>i).filter(i=>Math.abs(i-j)<=1);get('mp-column-description').textContent='Column '+(j+1)+' has 1 at '+(rows.length===2?'rows ':'rows ')+rows.map(i=>i+1).join(', ')+'.';const vec=get('mp-column-vector');if(window.MathJax && typeof MathJax.typesetClear==='function')MathJax.typesetClear([vec]);vec.textContent='\\(u_{'+(j+1)+'}=('+Array.from({length:8},(_,i)=>Math.abs(i-j)<=1?'1':'0').join(',')+')^{\\mathsf T}\\)';if(window.PuzzleMathTypeset)window.PuzzleMathTypeset(vec);}
 updateColumn(3);
 // A nonzero pattern with zero effect: u e4^T.
 setGrid('mp-kernel-grid',false,()=>{});setGrid('mp-kernel-effect',false,()=>{});const kernelPattern=zeros();for(let i=0;i<8;i++)if(u[i])kernelPattern[i*8+3]=1;paintGrid('mp-kernel-grid',kernelPattern);paintGrid('mp-kernel-effect',zeros());
 // Editable reachability check: delta u=0 and u^T delta=0.
 let delta=zeros(),selectedPreset='reachable';
 function parityChecks(){const row=Array(8).fill(0),col=Array(8).fill(0);for(let i=0;i<8;i++)for(let j=0;j<8;j++){row[i]^=delta[i*8+j]&u[j];col[j]^=u[i]&delta[i*8+j];}return {row,col,reachable:row.every(x=>x===0)&&col.every(x=>x===0)};}
 function fillBits(id,bits){get(id).replaceChildren(...bits.map((b,k)=>{const span=document.createElement('span');span.textContent=String(b);span.className=b?'fail':'ok';span.title='Check '+(k+1)+' = '+b;return span;}));}
 function updateDelta(){paintGrid('mp-delta-grid',delta);const r=parityChecks();fillBits('mp-row-checks',r.row);fillBits('mp-col-checks',r.col);get('mp-reach-verdict').textContent=r.reachable?'Reachable':'Not reachable';get('mp-reach-info').textContent=r.reachable?'Every parity check is zero.':'At least one parity check is 1.';for(const btn of document.querySelectorAll('[data-mp-delta]'))btn.setAttribute('aria-pressed',String(btn.dataset.mpDelta===selectedPreset));}
 setGrid('mp-delta-grid',true,i=>{delta[i]^=1;selectedPreset='custom';updateDelta()});
 function presetDelta(type){selectedPreset=type;delta=zeros();if(type==='reachable')toggleAt(delta,2*8+3);else if(type==='impossible')delta[0]=1;updateDelta();}
 document.querySelectorAll('[data-mp-delta]').forEach(btn=>btn.addEventListener('click',()=>presetDelta(btn.dataset.mpDelta)));
 presetDelta('reachable');
 document.querySelectorAll('[data-mp-jump]').forEach(btn=>btn.addEventListener('click',()=>get(btn.dataset.mpJump).scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})));
 window.PuzzlePanicMathematicsTest={getPress:()=>press,getPressEffect:()=>toggleAt(zeros(),press),getDelta:()=>delta.slice(),parityChecks,presetDelta,selectPress:i=>{press=i;updatePress()}};
})();
