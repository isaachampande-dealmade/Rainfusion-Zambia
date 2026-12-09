/* RainFusion Zambia 4.4 — satellite basemap with seven-day modelled rain/cloud layers.
   Satellite tiles show imagery; forecast overlays are numerical-model guidance, not future satellite pictures. */
(()=>{
 const $=id=>document.getElementById(id);
 const mapNode=$('rainMap'),status=$('radarStatus');
 if(!mapNode||!status||!window.L)return;
 const B={s:-18.2,n:-8.0,w:21.8,e:33.8},R=9,C=11,pts=[];
 for(let r=0;r<R;r++)for(let c=0;c<C;c++)pts.push({
  lat:B.n+(B.s-B.n)*r/(R-1),lon:B.w+(B.e-B.w)*c/(C-1),r,c
 });
 const day=$('radarDay'),slider=$('radarHour'),label=$('radarHourLabel'),model=$('radarModel'),layerChoice=$('radarLayer');
 let map,grid=[],hours=[],data={ecmwf:[],gfs:[]},playing=false,timer=null,activeLayer=null;
 const say=s=>status.textContent=s;
 const dateText=s=>new Date(s).toLocaleString(undefined,{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
 function init(){
  map=L.map(mapNode,{zoomControl:true}).setView([-13.5,27.8],5);
  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{
   maxZoom:17,attribution:'Tiles © Esri — Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community'
  }).addTo(map);
  map.fitBounds([[B.s,B.w],[B.n,B.e]]);
 }
 async function fetchModel(modelName){
  const lat=pts.map(p=>p.lat.toFixed(3)).join(',');
  const lon=pts.map(p=>p.lon.toFixed(3)).join(',');
  const url='https://api.open-meteo.com/v1/forecast?latitude='+lat+'&longitude='+lon+
   '&hourly=precipitation,cloud_cover&forecast_days=7&timezone=Africa%2FLusaka&models='+modelName+'&_rf='+Date.now();
  const res=await fetch(url);
  if(!res.ok)throw new Error('Forecast request failed: '+res.status);
  const json=await res.json(),arr=Array.isArray(json)?json:[json];
  if(!arr[0]?.hourly?.time)throw new Error('Forecast data was incomplete.');
  return arr.map(x=>({time:x.hourly.time,rain:x.hourly.precipitation||[],cloud:x.hourly.cloud_cover||[]}));
 }
 function chosen(i,h,key){
  const a=data.ecmwf[i]?.[key]?.[h],b=data.gfs[i]?.[key]?.[h];
  const av=Number(a),bv=Number(b);
  if(model.value==='ecmwf')return Number.isFinite(av)?av:null;
  if(model.value==='gfs')return Number.isFinite(bv)?bv:null;
  if(Number.isFinite(av)&&Number.isFinite(bv))return (av+bv)/2;
  return Number.isFinite(av)?av:(Number.isFinite(bv)?bv:null);
 }
 function rainColor(v){
  if(v<0.1)return '#244f91';if(v<1)return '#37a8d8';if(v<3)return '#39bd86';
  if(v<8)return '#f2d34f';if(v<15)return '#f28c38';return '#d93652';
 }
 function cloudColor(v){
  const light=Math.round(245-v*.72);
  return 'rgb('+light+','+(light+Math.round((255-light)*.12))+','+Math.min(255,light+8)+')';
 }
 function draw(){
  if(!map||!hours.length)return;
  const h=Number(slider.value),kind=layerChoice.value;
  grid.forEach(x=>map.removeLayer(x));grid=[];
  const dLat=(B.n-B.s)/R,dLon=(B.e-B.w)/C;
  pts.forEach((p,i)=>{
   const val=chosen(i,h,kind);
   if(val===null)return;
   const south=B.n-(p.r+1)*dLat,north=B.n-p.r*dLat;
   const west=B.w+p.c*dLon,east=B.w+(p.c+1)*dLon;
   const rect=L.rectangle([[south,west],[north,east]],{
    stroke:false,fill:true,fillColor:kind==='rain'?rainColor(val):cloudColor(val),
    fillOpacity:kind==='rain'?(val<0.1?.08:.68):Math.max(.08,Math.min(.72,val/140))
   }).addTo(map);
   rect.bindPopup((kind==='rain'?'Predicted rainfall':'Predicted cloud cover')+
    '<br>'+val.toFixed(1)+(kind==='rain'?' mm/hour':'%')+'<br>'+dateText(hours[h]));
   grid.push(rect);
  });
  label.textContent=dateText(hours[h])+' · '+(kind==='rain'?'Rainfall':'Cloud cover');
 }
 function fillDays(){
  day.innerHTML='';
  for(let d=0;d<7;d++){
   const opt=document.createElement('option'),t=hours[Math.min(d*24,hours.length-1)];
   opt.value=String(d);opt.textContent='Day '+(d+1)+' · '+new Date(t).toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short'});
   day.appendChild(opt);
  }
 }
 function stop(){playing=false;clearInterval(timer);timer=null;$('radarPlay').textContent='▶ Play';}
 async function load(){
  stop();$('radarLoad').disabled=true;say('Loading satellite map and seven-day rainfall/cloud forecast…');
  try{
   const results=await Promise.allSettled([fetchModel('ecmwf_ifs025'),fetchModel('ncep_gfs_seamless')]);
   data.ecmwf=results[0].status==='fulfilled'?results[0].value:[];
   data.gfs=results[1].status==='fulfilled'?results[1].value:[];
   if(!data.ecmwf.length&&!data.gfs.length)throw new Error('Forecast services are unavailable. Please try Update map again.');
   const base=data.ecmwf[0]||data.gfs[0];hours=base.time;
   slider.max=String(Math.min(167,hours.length-1));slider.value='0';fillDays();day.value='0';draw();
   say('Satellite imagery loaded. Seven-day model forecast ready. '+(data.ecmwf.length?'ECMWF available. ':'')+(data.gfs.length?'GFS available. ':'')+'Forecast overlays are model predictions, not future satellite observations.');
  }catch(e){say(e.message||'Unable to load forecast data.');}
  finally{$('radarLoad').disabled=false;}
 }
 day.addEventListener('change',()=>{slider.value=String(Math.min(Number(day.value)*24,Number(slider.max)));draw();});
 slider.addEventListener('input',()=>{day.value=String(Math.floor(Number(slider.value)/24));draw();});
 model.addEventListener('change',draw);layerChoice.addEventListener('change',draw);
 $('radarLoad').addEventListener('click',load);
 $('radarPlay').addEventListener('click',()=>{
  if(playing){stop();return;}if(!hours.length)return;
  playing=true;$('radarPlay').textContent='Ⅱ Pause';
  timer=setInterval(()=>{let n=Number(slider.value)+1;if(n>Number(slider.max))n=0;slider.value=String(n);day.value=String(Math.floor(n/24));draw();},800);
 });
 function resize(){if(map&&mapNode.offsetWidth){map.invalidateSize({pan:false});map.fitBounds([[B.s,B.w],[B.n,B.e]],{padding:[8,8]});}}
 document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.page==='radar'){setTimeout(resize,100);setTimeout(resize,400);}}));
 window.addEventListener('resize',()=>setTimeout(resize,100));
 init();load();
})();