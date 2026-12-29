/* RainFusion Zambia 4.4 — satellite imagery + seven-day rainfall forecast.
   Forecast overlays are numerical weather-model guidance. */
(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const status=$('radarStatus'),mapNode=$('rainMap');
 if(!mapNode)return;

 const bounds={south:-18.2,north:-8.0,west:21.8,east:33.8};
 const rows=11,cols=13,points=[];

 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)points.push({
  lat:bounds.north+(bounds.south-bounds.north)*r/(rows-1),
  lon:bounds.west+(bounds.east-bounds.west)*c/(cols-1)
 });

 const MODEL={
  icon:'icon_seamless',
  ecmwf:'ecmwf_ifs025',
  gfs:'ncep_gfs_seamless'
 };

 const LABEL={
  icon:'DWD ICON',
  ecmwf:'ECMWF IFS',
  gfs:'NOAA GFS',
  blend:'multi-model blend'
 };

 let map=null,layers=[],frames={},times=[];
 let hour=0,model='icon',playing=false,timer=null;
 const modelSelect=$('radarModel');if(modelSelect)modelSelect.value='icon';

 const daySelect=$('radarDay');
 const hourSlider=$('radarHour');
 const hourLabel=$('radarHourLabel');

 const fmt=n=>Number.isFinite(n)?
  (n<10?n.toFixed(1):Math.round(n)):'—';

 const color=mm=>
  mm>=20?'#7f0000':
  mm>=10?'#d73027':
  mm>=5?'#fc8d59':
  mm>=1?'#fee08b':
  mm>=0.1?'#91cf60':'#d9eef7';

 function setStatus(s){
  if(status)status.textContent=s;
 }

 function initMap(){
  if(!window.L){
   setStatus('Map library unavailable. Check internet and refresh.');
   return false;
  }

  map=L.map('rainMap',{
   zoomControl:true,
   scrollWheelZoom:false,
   minZoom:4,
   maxZoom:10
  }).setView([-13.5,27.8],5);

  // Satellite imagery — no YouTube or video feed.
  L.tileLayer(
   'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
   {
    maxZoom:19,
    attribution:'Tiles © Esri and imagery contributors',
    crossOrigin:true
   }
  ).addTo(map);

  map.fitBounds([
   [bounds.south,bounds.west],
   [bounds.north,bounds.east]
  ]);

  return true;
 }

 function clearLayers(){
  layers.forEach(l=>map.removeLayer(l));
  layers=[];
 }

 function apiUrl(which){
  const q=new URLSearchParams({
   latitude:points.map(p=>p.lat.toFixed(3)).join(','),
   longitude:points.map(p=>p.lon.toFixed(3)).join(','),
   hourly:'precipitation',
   forecast_days:'7',
   timezone:'Africa/Lusaka',
   models:MODEL[which]
  });

  return 'https://api.open-meteo.com/v1/forecast?'+q.toString();
 }

 async function fetchModel(which){
  const cacheKey='rfz-map-'+which;
  try{
   const cached=JSON.parse(localStorage.getItem(cacheKey)||'null');
   if(cached&&Date.now()-cached.savedAt<30*60*1000)return cached.data;
  }catch{}
  const res=await fetch(apiUrl(which),{cache:'no-store'});
  if(!res.ok)throw new Error(LABEL[which]+' forecast request failed (HTTP '+res.status+').');
  const json=await res.json();
  const arr=Array.isArray(json)?json:[json];
  if(arr.length!==points.length||!arr[0]?.hourly?.time)throw new Error(LABEL[which]+' returned incomplete data.');
  try{localStorage.setItem(cacheKey,JSON.stringify({savedAt:Date.now(),data:arr}));}catch{}
  return arr;
 }

 function buildDays(){
  daySelect.innerHTML='';

  for(let d=0;d<7;d++){
   const idx=Math.min(d*24,times.length-1);
   const date=new Date(times[idx]);

   const option=document.createElement('option');
   option.value=idx;
   option.textContent=date.toLocaleDateString('en-ZM',{
    weekday:'long',
    day:'numeric',
    month:'short'
   });

   daySelect.append(option);
  }

  daySelect.selectedIndex=Math.min(6,Math.floor(hour/24));
 }

 function valueAt(i){
  const vals=[];
  const chosen=model==='blend'?
   ['icon','ecmwf','gfs']:[model];

  chosen.forEach(key=>{
   const v=frames[key]?.[i]?.hourly?.precipitation?.[hour];
   if(Number.isFinite(v))vals.push(v);
  });

  return vals.length?
   vals.reduce((a,b)=>a+b,0)/vals.length:null;
 }

 function updateRainAlert(){
  const box=$('rainAlert');
  if(!box)return;
  const when=times[hour]?new Date(times[hour]).toLocaleString('en-ZM',{
   weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hour12:false
  }):'selected forecast hour';
  const hotspots=points.map(pt=>({lat:pt.lat,lon:pt.lon,mm:valueAt(points.indexOf(pt))}))
   .filter(p=>Number.isFinite(p.mm)&&p.mm>=5)
   .sort((a,b)=>b.mm-a.mm);
  const peak=hotspots[0];
  if(!peak){
   box.style.background='#123b32';box.style.borderColor='#4ade80';
   box.innerHTML='<strong>GREEN · NO HEAVY-RAINFALL SIGNAL</strong><div style="margin-top:5px">No forecast grid point reaches 5 mm/h for '+when+'. Local showers may still occur; keep checking updated forecasts.</div>';
   return;
  }
  const level=peak.mm>=20?'VERY INTENSE':peak.mm>=10?'HEAVY':'MODERATE';
  const bg=peak.mm>=20?'#5b1010':peak.mm>=10?'#6b2b16':'#594515';
  const border=peak.mm>=20?'#ef4444':peak.mm>=10?'#fb923c':'#facc15';
  box.style.background=bg;box.style.borderColor=border;
  const items=hotspots.slice(0,8).map((p,i)=>{
   const kind=p.mm>=20?'VERY INTENSE':p.mm>=10?'HEAVY':'MODERATE';
   const shade=p.mm>=20?'#ef4444':p.mm>=10?'#fb923c':'#facc15';
   return '<li style="margin:6px 0"><span style="color:'+shade+';font-weight:800">'+kind+'</span> · '+fmt(p.mm)+' mm/h near '+p.lat.toFixed(1)+'°, '+p.lon.toFixed(1)+'°</li>';
  }).join('');
  box.innerHTML='<strong>'+level+' RAINFALL SIGNAL · '+hotspots.length+' forecast hotspot(s)</strong>'+
   '<div style="margin-top:5px">Peak: '+fmt(peak.mm)+' mm/h near '+peak.lat.toFixed(1)+'°, '+peak.lon.toFixed(1)+'° · '+when+'</div>'+
   '<ul style="margin:8px 0 0;padding-left:19px">'+items+'</ul>'+
   '<div style="margin-top:8px;font-weight:400">These are approximate forecast-grid locations, not confirmed town observations or official warnings. Take precautions and follow Zambia Meteorological Department and local emergency advice.</div>';
 }

 function drawForecast(){
  if(!map||!times.length)return;

  clearLayers();

  points.forEach((pt,i)=>{
   const val=valueAt(i);
   if(!Number.isFinite(val)||val<0.1)return;

   const c=color(val);

   const circle=L.circle([pt.lat,pt.lon],{
    radius:78000,
    color:c,
    weight:0,
    opacity:0,
    fillColor:c,
    fillOpacity:Math.min(.88,.38+val/32)
   }).bindTooltip(
    `<b>${fmt(val)} mm/h</b> · ${LABEL[model]}`
   );

   circle.addTo(map);
   layers.push(circle);
  });

  const date=times[hour]?
   new Date(times[hour]):null;

  hourLabel.textContent=date?
   date.toLocaleString('en-ZM',{
    weekday:'short',
    day:'numeric',
    month:'short',
    hour:'2-digit',
    minute:'2-digit',
    hour12:false
   })+' · '+(hour+1)+' / '+times.length:'—';

  hourSlider.max=times.length-1;
  hourSlider.value=hour;

  daySelect.selectedIndex=Math.min(6,Math.floor(hour/24));
  updateRainAlert();
 }

 async function loadForecast(){
  if(!map&&!initMap())return;

  stop();
  $('radarLoad').disabled=true;

  setStatus('Loading seven-day rainfall forecast across Zambia…');

  try{
   const wanted=model==='blend'?
    ['icon','ecmwf','gfs']:[model];

   const settled=await Promise.allSettled(
    wanted.map(fetchModel)
   );

   const next={...frames};
   const successes=[];
   const failures=[];

   settled.forEach((result,i)=>{
    const key=wanted[i];

    if(result.status==='fulfilled'){
     next[key]=result.value;
     successes.push(key);
    }else{
     next[key]=null;
     failures.push(LABEL[key]+' unavailable');
    }
   });

   if(!successes.length)
    throw new Error(failures.join(' '));

   frames=next;

   const primary=frames[successes[0]][0];
   times=primary.hourly.time;

   if(!times?.length)
    throw new Error('No hourly forecast times returned.');

   hour=Math.min(hour,times.length-1);

   buildDays();
   drawForecast();

   const names=successes.map(k=>LABEL[k]).join(' + ');

   setStatus(
    `${points.length} forecast locations across Zambia · ${names} · Updated ${new Date().toLocaleTimeString('en-ZM')}. Forecast uncertainty increases toward days 5–7.`
   );

  }catch(err){
   setStatus(
    (err.message||'Forecast unavailable')+
    ' Please try Update map again.'
   );
  }finally{
   $('radarLoad').disabled=false;
  }
 }

 function stop(){
  playing=false;
  if(timer)clearInterval(timer);
  timer=null;
  $('radarPlay').textContent='▶ Play forecast';
 }

 daySelect.addEventListener('change',()=>{
  hour=Number(daySelect.value);
  drawForecast();
 });

 hourSlider.addEventListener('input',()=>{
  hour=Number(hourSlider.value);
  drawForecast();
 });

 $('radarModel').addEventListener('change',e=>{
  model=e.target.value;
  loadForecast();
 });

 $('radarLoad').addEventListener('click',loadForecast);

 $('radarPlay').addEventListener('click',()=>{
  if(playing){
   stop();
   return;
  }

  if(!times.length)return;

  playing=true;
  $('radarPlay').textContent='Ⅱ Pause';

  timer=setInterval(()=>{
   hour=(hour+1)%times.length;
   drawForecast();
  },850);
 });

 document.querySelectorAll('.tab').forEach(btn=>{
  btn.addEventListener('click',()=>{
   if(btn.dataset.page==='radar'&&map)
    setTimeout(()=>map.invalidateSize(),120);
  });
 });

 loadForecast();
})();

