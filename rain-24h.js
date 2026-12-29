(()=>{
 'use strict';
 const root=document.getElementById('rain24List');
 const status=document.getElementById('rain24Status');
 const refresh=document.getElementById('rain24Refresh');
 if(!root||!status)return;
 const places=[
 ['Lusaka',-15.4167,28.2833],['Chilanga',-15.55,28.3],['Kafue',-15.77,28.18],['Chongwe',-15.33,28.68],
 ['Mazabuka',-15.856,27.748],['Choma',-16.808,26.987],['Livingstone',-17.842,25.854],['Monze',-16.283,27.483],['Kalomo',-17.03,26.48],['Siavonga',-16.5382,28.7085],['Sinazongwe',-17.26,27.46],
 ['Kabwe',-14.446,28.446],['Kapiri Mposhi',-13.97,28.68],['Mkushi',-13.62,29.39],['Serenje',-13.23,30.24],['Mumbwa',-14.98,27.06],
 ['Ndola',-12.958,28.636],['Kitwe',-12.802,28.214],['Chingola',-12.53,27.85],['Mufulira',-12.55,28.24],['Luanshya',-13.14,28.4],['Mpongwe',-13.52,28.15],['Chililabombwe',-12.37,27.82],
 ['Chipata',-13.6333,32.65],['Katete',-14.06,32.05],['Petauke',-14.2426,31.3253],['Lundazi',-12.29,33.18],['Nyimba',-14.56,30.82],['Chadiza',-14.07,32.44],
 ['Kasama',-10.2129,31.1808],['Mbala',-8.84,31.37],['Mpulungu',-8.76,31.11],['Mungwi',-10.17,31.37],['Luwingu',-10.26,29.93],
 ['Mansa',-11.1998,28.8943],['Samfya',-11.36,29.56],['Nchelenge',-9.35,28.74],['Kawambwa',-9.79,29.08],['Mwense',-10.38,28.70],
 ['Solwezi',-12.1833,26.4],['Mwinilunga',-11.74,24.43],['Zambezi',-13.54,23.1],['Kabompo',-13.59,24.20],['Kasempa',-13.54,25.85],
 ['Mongu',-15.25,23.15],['Sesheke',-17.4759,24.2968],['Kaoma',-14.8,24.8],['Lukulu',-14.37,23.25],['Senanga',-16.12,23.27],['Kalabo',-14.99,22.68],
 ['Mpika',-11.8343,31.4529],['Isoka',-10.16,32.63],['Chinsali',-10.55,32.07],['Nakonde',-9.34,32.75]
 ];
 const fmt=n=>n<10?n.toFixed(1):n.toFixed(0);
 const esc=s=>String(s).replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[c]));
 function setStatus(s){status.textContent=s;}
 async function load(){
  refresh.disabled=true;refresh.textContent='Loading…';root.innerHTML='<p class="section-sub">Retrieving the latest hourly rainfall forecast for towns across Zambia…</p>';
  try{
   const p=new URLSearchParams({latitude:places.map(x=>x[1]).join(','),longitude:places.map(x=>x[2]).join(','),hourly:'precipitation',forecast_days:'2',timezone:'Africa/Lusaka'});
   const response=await fetch('https://api.open-meteo.com/v1/forecast?'+p.toString(),{cache:'no-store'});
   if(!response.ok)throw new Error('Forecast service returned HTTP '+response.status);
   const payload=await response.json();
   const results=Array.isArray(payload)?payload:[payload];
   if(results.length!==places.length)throw new Error('The forecast service returned incomplete town coverage.');
   const now=Date.now();
   const rows=results.map((data,i)=>{
    const times=data.hourly&&data.hourly.time,vals=data.hourly&&data.hourly.precipitation;
    if(!times||!vals) return null;
    const indices=times.map((t,j)=>({t:new Date(t).getTime(),j})).filter(x=>x.t>=now-3600000&&x.t<now+23*3600000).map(x=>x.j).slice(0,24);
    const rain=indices.reduce((sum,j)=>sum+(Number(vals[j])||0),0);
    const wet=indices.filter(j=>(Number(vals[j])||0)>=0.1);
    if(rain<0.1)return null;
    const first=wet.length?new Date(times[wet[0]]).toLocaleTimeString('en-ZM',{hour:'2-digit',minute:'2-digit',hour12:false}):'—';
    return {name:places[i][0],rain,first,duration:wet.length};
   }).filter(Boolean).sort((a,b)=>b.rain-a.rain);
   if(!rows.length){root.innerHTML='<div class="insight">No measurable rainfall (0.1 mm or more) is currently forecast for the listed towns in the next 24 hours.</div>';}
   else{
    root.innerHTML='<div class="section-sub" style="margin-bottom:12px">'+rows.length+' locations with measurable rainfall forecast · sorted by highest expected total</div>'+rows.map((r,i)=>'<article class="farm-tile" style="display:grid;grid-template-columns:1fr auto;gap:8px;align-items:center;margin:8px 0"><div><h3 style="margin:0 0 4px">'+(i+1)+'. '+esc(r.name)+'</h3><p>Rain may begin around '+r.first+' · '+r.duration+' wet forecast hour(s)</p></div><strong style="font-size:22px;white-space:nowrap">'+fmt(r.rain)+' mm</strong></article>').join('');
   }
   setStatus('Updated '+new Date().toLocaleString('en-ZM',{hour:'2-digit',minute:'2-digit',day:'numeric',month:'short'})+' · Open-Meteo hourly model forecast · Zambia time (CAT).');
  }catch(error){root.innerHTML='<div class="warning-note">Could not load the 24-hour rainfall list: '+esc(error.message)+'. Please refresh when the connection is available.</div>';setStatus('Forecast unavailable; no sample rainfall values are shown.');}
  finally{refresh.disabled=false;refresh.textContent='↻ Refresh list';}
 }
 refresh.addEventListener('click',load);
 document.querySelector('[data-page="rain24"]')?.addEventListener('click',()=>{if(!root.dataset.loaded){root.dataset.loaded='yes';load();}});
 load();
 setInterval(load,30*60*1000);
})();