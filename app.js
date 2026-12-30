const el=id=>document.getElementById(id);
const modal=el('movie'), video=modal.querySelector('video');
el('watch').onclick=()=>{modal.showModal();video.play().catch(()=>{})};
el('close').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal) {
 const r=modal.getBoundingClientRect(); if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()
}};
modal.onclose=()=>video.pause();
function tabs(id,labels,active,action){
 const nodes=labels.map((label,i)=>{
  const b=document.createElement('button');b.textContent=label;b.setAttribute('aria-pressed',i===active);
  b.onclick=()=>action(i);return b
 });
 const focus=el(id).contains(document.activeElement);
 el(id).replaceChildren(...nodes);
 if(focus)nodes[active].focus({preventScroll:true})
}
let active=2;
el('prev').onclick=()=>compare((active+4)%5);
el('next').onclick=()=>compare((active+1)%5);
el('mode').onclick=()=>{
 const sw=el('slide').hidden;
 el('slide').hidden=!sw;
 document.querySelector('.comparison').hidden=sw;
 el('mode').textContent=sw?'Show three views':'Compare with slider'
};
el('copy').onclick=async()=>{
 const b=el('copy'), c=document.querySelector('pre code');
 try{await navigator.clipboard.writeText(c.textContent);b.textContent='Copied'}
 catch{const r=document.createRange();r.selectNodeContents(c);const s=window.getSelection();s.removeAllRanges();s.addRange(r);b.textContent='Selected — use Ctrl/Cmd+C'}
 setTimeout(()=>b.textContent='Copy code',2400)
};
el('wipe').oninput=()=>el('compare').style.setProperty('--x',el('wipe').value+'%');
const findings=['The translation error falls by 62.9 cm despite a slight rise in rotation error.','Both errors fall below the acceptance limits.','A long surface hides a 1.19 m shift. Graph reduces translation error to 8.5 cm.','A change of pose reduces rotation error from 147.5° to 0.6°.','Failure case. Graph pushes translation error above the 30 cm limit.'];
function compare(i){
 active=i; const s=scenes[i],fmt=x=>x[0].toFixed(1)+'° / '+x[1].toFixed(1)+' cm';
 tabs('cases',scenes.map((_,j)=>'ABCDE'[j]),i,compare);
 el('before').src='media/'+i+'-0.jpg';el('after').src='media/'+i+'-1.jpg';
 el('pair').textContent=[s.title+' '+s.pair,s.feature,s.over+'% overlap'].join(' · ');
 el('finding').textContent=findings[i];el('errA').textContent=fmt(s.a);el('errB').textContent=fmt(s.b);
 el('cloud').src='media/'+i+'.jpg';el('left').src=el('before').src;el('middle').src=el('after').src;
 el('ca').textContent='Coverage · '+fmt(s.a);el('cb').textContent='Graph · '+fmt(s.b);
 el('pair').textContent='3DLoMatch, '+el('pair').textContent+'.';
 el('wipe').value=50;el('wipe').oninput()
}
compare(2);
const datasets=['3DMatch','3DLoMatch','KITTI','ETH'],features=['FPFH','FCGF','SpinNet'];
function results(d,f){
 tabs('sets',datasets,d,i=>results(i,Math.min(1,f)));
 tabs('features',features.slice(0,d===3?3:2),f,i=>results(d,i));
 const list=Object.entries(recall).map(([name,row])=>[name,row[2*d+f]]).filter(x=>x[1]!=null).sort((a,b)=>b[1]-a[1]);
 el('protocol').textContent=[datasets[d],features[f],['1,623','1,781','555','713'][d]+' pairs',d===2?'5° / 60 cm':'15° / 30 cm'].join('   ·   ');
 el('bars').innerHTML=list.map(([name,v])=>'<div class="bar '+(name==='CAN-Reg'?'ours':'')+'"><span>'+name+'</span><div><i style="--width:'+v+'%"></i></div><strong>'+v.toFixed(2)+'%</strong></div>').join('');
 el('context').textContent='CAN-Reg vs. DualReg: +'+(recall['CAN-Reg'][2*d+f]-recall.DualReg[2*d+f]).toFixed(2)+' percentage points. '+(d===3&&f===0?'SC²-PCR leads this setting.':'Higher recall is better.')
}
results(1,0)
