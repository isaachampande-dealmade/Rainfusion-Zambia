/* RainFusion Zambia 4.3 — seven-day model rainfall forecast.
   Forecast guidance only: this is not observed radar or a satellite image. */
(()=>{
 const $=id=>document.getElementById(id);
 const mapNode=$('rainMap'),status=$('radarStatus');
 if(!mapNode||!status)return;
 const bounds={south:-18.2,north:-8.0,west:21.8,east:33.8};
 const rows=6,cols=7,points=[];
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)points.push({
  lat:bounds.north+(bounds.south-bounds.north)*r/(rows-1),
  lon:bounds.west+(bounds.east-bounds.west)*c/(cols-1)
 });
 let map=null,markers=[],series={ecmwf:[],gfs:[]},hours=[],playing=false,timer=null;
 const day=$('radarDay'),slider=$('radarHour'),label=$('radarHourLabel'),model=$('radarModel');
 const fmt=n=>Number.isFinite(n)?n.toFixed(1):'—';
 const color=n=>n>=20?'#a50026':n>=10?'#f46d43':n>=5?'#fdae61':n>=1?'#74add1':'#d9eef7';
 const setStatus=s=>status.textContent=s;
 function init(){
  if(!window.L){setStatus('The map library did not load. Check your connection and refresh.');return false;}
  map=L.map(mapNode,{zoomControl:true}).setView([-13.5,27.8],5);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{
   maxZoom:12,attribution:'© OpenStreetMap contributors'
  }).addTo(map);
  map.fitBounds([[bounds.south,bounds.west],[bounds.north,bounds.east]]);
  return true;
 }
 async function fetchModel(key,modelName){
  const out=[];
  for(let start=0;start<points.length;start+=7){
   const batch=points.slice(start,start+7);
   const lat=batch.map(p=>p.lat.toFixed(3)).join(',');
   const lon=batch.map(p=>p.lon.toFixed(3)).join(',');
   const url='https://api.open-meteo.com/v1/forecast?latitude='+lat+
    '&longitude='+lon+'&hourly=precipitation&forecast_days=7&timezone=auto&models='+modelName;
   const response=await fetch(url);
   if(!response.ok)throw new Error(key+' forecast request failed ('+response.status+')');
   const data=await response.json();
   const list=Array.isArray(data)?data:[data];
   list.forEach((item,i)=>{
    if(!item.hourly||!item.hourly.time||!item.hourly.precipitation)throw new Error('Forecast data is incomplete.');
    out[start+i]={times:item.hourly.time,values:item.hourly.precipitation.map(v=>Number(v)||0)};
   });
  }
  return out;
 }
 function selectedValue(i,h){
  const a=series.ecmwf[i]?.values[h],b=series.gfs[i]?.values[h];
  if(model.value==='ecmwf')return a;
  if(model.value==='gfs')return b;
  if(Number.isFinite(a)&&Number.isFinite(b))return (a+b)/2;
  return Number.isFinite(a)?a:b;
 }
 function draw(){
  const h=Number(slider.value);
  markers.forEach(m=>map.removeLayer(m));markers=[];
  points.forEach((p,i)=>{
   const mm=selectedValue(i,h);
   if(!Number.isFinite(mm))return;
   const marker=L.circleMarker([p.lat,p.lon],{
    radius:13,stroke:true,weight:1,color:'#17394b',opacity:.8,
    fillColor:color(mm),fillOpacity:mm<0.2 ? 0.24 : 0.78
   }).addTo(map);
   marker.bindPopup('<b>Rainfall forecast</b><br>'+p.lat.toFixed(2)+'°, '+p.lon.toFixed(2)+'°<br><b>'+fmt(mm)+' mm</b> in this hour');
   markers.push(marker);
  });
  const d=new Date(hours[h]);
  label.textContent=d.toLocaleString(undefined,{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
 }
 function populateDays(){
  day.innerHTML='';
  for(let i=0;i<7;i++){
   const d=new Date(hours[i*24]);
   const option=document.createElement('option');
   option.value=String(i);
   option.textContent='Day '+(i+1)+' · '+d.toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short'});
   day.appendChild(option);
  }
 }
 function stop(){playing=false;clearInterval(timer);timer=null;$('radarPlay').textContent='▶ Play';}
 async function load(){
  stop();$('radarLoad').disabled=true;setStatus('Loading seven-day rainfall forecast from Open-Meteo…');
  try{
   const results=await Promise.allSettled([
    fetchModel('ecmwf','ecmwf_ifs025'),fetchModel('gfs','ncep_gfs_seamless')
   ]);
   series.ecmwf=results[0].status==='fulfilled'?results[0].value:[];
   series.gfs=results[1].status==='fulfilled'?results[1].value:[];
   if(!series.ecmwf.length&&!series.gfs.length)throw new Error('Forecast providers are temporarily unavailable. Please try again.');
   const base=series.ecmwf[0]||series.gfs[0];hours=base.times;
   slider.max=String(Math.min(167,hours.length-1));slider.value='0';
   populateDays();day.value='0';draw();
   const e=results[0].status==='fulfilled'?'ECMWF available':'ECMWF unavailable';
   const g=results[1].status==='fulfilled'?'GFS available':'GFS unavailable';
   setStatus('Seven-day model forecast loaded · '+e+' · '+g+'. Coloured circles show forecast rainfall per hour, not live radar.');
  }catch(err){setStatus(err.message||'Could not load forecast data. Please try again.');}
  finally{$('radarLoad').disabled=false;}
 }
 day.addEventListener('change',()=>{slider.value=String(Number(day.value)*24);draw();});
 slider.addEventListener('input',()=>{day.value=String(Math.floor(Number(slider.value)/24));draw();});
 model.addEventListener('change',draw);
 $('radarLoad').addEventListener('click',load);
 $('radarPlay').addEventListener('click',()=>{
  if(playing){stop();return;}
  if(!hours.length)return;
  playing=true;$('radarPlay').textContent='Ⅱ Pause';
  timer=setInterval(()=>{let n=Number(slider.value)+1;if(n>Number(slider.max))n=0;slider.value=String(n);day.value=String(Math.floor(n/24));draw();},900);
 });
 function resizeMap(){
  if(!map||!mapNode.offsetWidth||!mapNode.offsetHeight)return;
  map.invalidateSize({pan:false});
  map.fitBounds([[bounds.south,bounds.west],[bounds.north,bounds.east]],{padding:[8,8]});
 }
 document.querySelectorAll('.tab').forEach(button=>{
  button.addEventListener('click',()=>{
   if(button.dataset.page==='radar'){
    setTimeout(resizeMap,80);
    setTimeout(resizeMap,350);
    setTimeout(resizeMap,900);
   }
  });
 });
 window.addEventListener('resize',()=>setTimeout(resizeMap,100));
 if(init())load();
})();
