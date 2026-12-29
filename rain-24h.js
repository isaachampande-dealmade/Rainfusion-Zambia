(()=> {
 'use strict';
 const root=document.getElementById('rain24List');
 const status=document.getElementById('rain24Status');
 const refresh=document.getElementById('rain24Refresh');
 if(!root||!status||!refresh)return;
 // 116 district-centre/representative points; district dataset: Open Admin Data (CC BY 4.0).
 const districts=[["Chibombo","Central",-14.857,27.64],["Chisamba","Central",-14.772,28.459],["Chitambo","Central",-12.543,30.4],["Kabwe","Central",-14.458,28.4],["Kapiri Mposhi","Central",-14.196,28.487],["Luano","Central",-14.461,29.568],["Mkushi","Central",-13.765,29.483],["Mumbwa","Central",-14.957,26.469],["Ngabwe","Central",-14.095,27.378],["Serenje","Central",-13.189,30.598],["Shibuyunji","Central",-15.332,27.683],["Chililabombwe","Copperbelt",-12.358,27.761],["Chingola","Copperbelt",-12.504,27.788],["Kalulushi","Copperbelt",-12.761,27.855],["Kitwe","Copperbelt",-12.83,28.262],["Luanshya","Copperbelt",-13.074,28.348],["Lufwanyama","Copperbelt",-12.951,27.572],["Masaiti","Copperbelt",-13.342,28.686],["Mpongwe","Copperbelt",-13.574,27.635],["Mufulira","Copperbelt",-12.561,28.254],["Ndola","Copperbelt",-12.946,28.536],["Chadiza","Eastern",-14.113,32.476],["Chipata","Eastern",-13.742,32.637],["Katete","Eastern",-14.048,32.022],["Lundazi","Eastern",-12.415,33.337],["Mambwe","Eastern",-13.357,32.024],["Nyimba","Eastern",-14.393,30.582],["Petauke","Eastern",-14.377,31.283],["Sinda","Eastern",-14.258,31.778],["Vubwi","Eastern",-13.994,32.906],["Chasefu","Eastern",-11.922,33.154],["Chipangali","Eastern",-13.319,32.68],["Kasenengwa","Eastern",-13.666,32.265],["Lumezi","Eastern",-12.696,32.539],["Lusangazi","Eastern",-13.775,31.409],["Chama","Eastern",-11.274,32.798],["Chembe","Luapula",-11.746,28.642],["Chienge","Luapula",-8.777,29.11],["Chipili","Luapula",-10.48,29.14],["Kawambwa","Luapula",-9.765,29.376],["Lunga","Luapula",-11.57,30.123],["Mansa","Luapula",-11.124,28.965],["Milenge","Luapula",-11.938,29.212],["Mwansabombwe","Luapula",-9.955,28.778],["Mwense","Luapula",-10.52,28.74],["Nchelenge","Luapula",-9.368,28.727],["Samfya","Luapula",-11.747,29.648],["Chifunabuli","Luapula",-11.09,29.657],["Chilanga","Lusaka",-15.451,28.088],["Chirundu","Lusaka",-16.104,28.642],["Chongwe","Lusaka",-15.39,28.62],["Kafue","Lusaka",-15.723,28.677],["Luangwa","Lusaka",-15.353,30.068],["Lusaka","Lusaka",-15.426,28.313],["Rufunsa","Lusaka",-15.164,29.465],["Chinsali","Muchinga",-10.298,32.215],["Isoka","Muchinga",-10.022,32.773],["Mafinga","Muchinga",-10.323,33.263],["Mpika","Muchinga",-12.05,31.764],["Nakonde","Muchinga",-9.465,32.609],["Shiwang'andu","Muchinga",-11.088,31.835],["Kanchibiya","Muchinga",-11.535,30.863],["Lavushimanda","Muchinga",-12.593,31.023],["Chilubi","Northern",-11.09,30.295],["Kaputa","Northern",-8.814,29.464],["Kasama","Northern",-10.551,31.029],["Luwingu","Northern",-10.552,30.182],["Mbala","Northern",-8.964,31.472],["Mporokoso","Northern",-9.463,29.931],["Mpulungu","Northern",-8.983,30.717],["Mungwi","Northern",-9.992,31.684],["Nsama","Northern",-8.814,29.948],["Senga Hill","Northern",-9.277,31.826],["Lunte","Northern",-9.828,30.257],["Lupososhi","Northern",-10.656,29.599],["Chavuma","North-Western",-13.293,22.32],["Ikelenge","North-Western",-11.254,24.215],["Kabompo","North-Western",-13.517,23.988],["Kasempa","North-Western",-13.795,26.257],["Manyinga","North-Western",-13.081,24.312],["Mufumbwe","North-Western",-13.766,25.035],["Mwinilunga","North-Western",-12.156,24.586],["Solwezi","North-Western",-12.304,26.51],["Zambezi","North-Western",-13.599,22.832],["Kalumbila","North-Western",-12.362,25.671],["Mushindamo","North-Western",-12.5,26.836],["Chikankata","Southern",-16.032,28.22],["Choma","Southern",-16.86,27.048],["Gwembe","Southern",-16.661,28.005],["Kalomo","Southern",-16.843,26.431],["Kazungula","Southern",-17.051,25.695],["Livingstone","Southern",-17.81,25.825],["Mazabuka","Southern",-15.894,27.777],["Monze","Southern",-16.129,27.342],["Namwala","Southern",-15.957,26.792],["Pemba","Southern",-16.756,27.403],["Siavonga","Southern",-16.408,28.478],["Sinazongwe","Southern",-17.457,27.282],["Zimba","Southern",-17.667,26.619],["Itezhi-Tezhi","Southern",-15.923,25.873],["Kalabo","Western",-14.856,22.786],["Kaoma","Western",-14.518,24.621],["Limulunga","Western",-14.96,23.389],["Luampa","Western",-15.433,24.846],["Lukulu","Western",-14.375,23.847],["Mitete","Western",-14.284,22.938],["Mongu","Western",-15.443,23.718],["Mulobezi","Western",-16.28,24.727],["Mwandi","Western",-17.112,24.684],["Nalolo","Western",-15.831,22.879],["Nkeyema","Western",-14.861,25.162],["Senanga","Western",-16.023,23.693],["Sesheke","Western",-16.931,23.864],["Shangombo","Western",-16.495,22.485],["Sikongo","Western",-15.323,22.247],["Sioma","Western",-16.757,23.145]];
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const amount=n=>n.toFixed(1);
 let rainMap24=null, rainMarkers24=null;
 function initRainMap(){
  const node=document.getElementById('rain24Map');
  if(!node||!window.L)return;
  if(!rainMap24){
   rainMap24=L.map(node,{scrollWheelZoom:false}).setView([-13.5,27.8],5.2);
   L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:12,attribution:'&copy; OpenStreetMap contributors'}).addTo(rainMap24);
   rainMarkers24=L.layerGroup().addTo(rainMap24);
  }
  setTimeout(()=>rainMap24.invalidateSize(),120);
 }
 function rainColour(mm){
  if(mm>=20)return '#7f0000';
  if(mm>=10)return '#d73027';
  if(mm>=5)return '#fc8d59';
  if(mm>=1)return '#fee08b';
  return '#91cf60';
 }
 function drawRainOnlyMap(rows){
  initRainMap();
  if(!rainMap24||!rainMarkers24)return;
  rainMarkers24.clearLayers();
  rows.forEach(r=>{
   const point=districts.find(d=>d[0]===r.name);
   if(!point)return;
   const circle=L.circleMarker([point[2],point[3]],{radius:Math.max(7,Math.min(19,7+Math.sqrt(r.rain)*2)),color:'#08243a',weight:1.5,fillColor:rainColour(r.rain),fillOpacity:.9});
   circle.bindPopup('<b>'+esc(r.name)+' District</b><br>'+esc(r.province)+' Province<br><b>'+amount(r.rain)+' mm</b> expected in next 24 hours');
   rainMarkers24.addLayer(circle);
  });
  if(rows.length){
   const bounds=rainMarkers24.getBounds();
   if(bounds.isValid())rainMap24.fitBounds(bounds.pad(.18),{maxZoom:7});
  }else{
   rainMap24.setView([-13.5,27.8],5.2);
  }
 }
 function setStatus(s){status.textContent=s;}
 async function getBatch(batch){
  const q=new URLSearchParams({
   latitude:batch.map(x=>x[2]).join(','),
   longitude:batch.map(x=>x[3]).join(','),
   hourly:'precipitation',
   forecast_days:'2',
   timezone:'UTC'
  });
  const res=await fetch('https://api.open-meteo.com/v1/forecast?'+q.toString(),{cache:'no-store'});
  if(!res.ok)throw new Error('Forecast service returned HTTP '+res.status);
  const json=await res.json();
  const arr=Array.isArray(json)?json:[json];
  if(arr.length!==batch.length)throw new Error('Incomplete forecast response for a district batch.');
  return arr;
 }
 async function load(){
  refresh.disabled=true;refresh.textContent='Loading…';
  root.innerHTML='<p class="section-sub">Loading hourly forecasts for all 116 districts…</p>';
  try{
   const batches=[];
   for(let i=0;i<districts.length;i+=50)batches.push(districts.slice(i,i+50));
   const responses=await Promise.all(batches.map(getBatch));
   const forecasts=responses.flat();
   if(forecasts.length!==districts.length)throw new Error('Not all 116 district forecasts were returned.');
   const now=Date.now(),end=now+24*60*60*1000;
   const rows=forecasts.map((data,i)=>{
    const times=data.hourly&&data.hourly.time,vals=data.hourly&&data.hourly.precipitation;
    if(!times||!vals)return null;
    const indices=times.map((t,j)=>({ms:Date.parse(t+'Z'),j})).filter(x=>x.ms>=now&&x.ms<end).map(x=>x.j);
    const total=indices.reduce((sum,j)=>sum+(Number(vals[j])||0),0);
    const wet=indices.filter(j=>(Number(vals[j])||0)>0);
    if(total<0.1)return null; // Hide every district below the measurable-rain threshold.
    const first=wet.length?new Date(Date.parse(times[wet[0]]+'Z')).toLocaleTimeString('en-ZM',{hour:'2-digit',minute:'2-digit',hour12:false}):'—';
    return {name:districts[i][0],province:districts[i][1],rain:total,first,hours:wet.length};
   }).filter(Boolean).sort((a,b)=>b.rain-a.rain);
   drawRainOnlyMap(rows);
   const coverage='<div class="section-sub" style="margin-bottom:12px">Forecast checked for all 116 districts · '+rows.length+' districts currently have measurable rain (≥0.1 mm) forecast · only rainy districts are shown on the map and list · highest totals first.</div>';
   if(!rows.length){
    root.innerHTML=coverage+'<div class="insight">No place is forecast to receive measurable rainfall (at least 0.1 mm) in the next 24 hours. All districts and towns will remain hidden until rainfall is forecast.</div>';
   }else{
    root.innerHTML=coverage+rows.map((r,i)=>'<article class="farm-tile" style="display:grid;grid-template-columns:1fr auto;gap:8px;align-items:center;margin:8px 0"><div><h3 style="margin:0 0 4px">'+(i+1)+'. '+esc(r.name)+' District</h3><p>'+esc(r.province)+' Province · Rain may begin around '+r.first+' CAT · '+r.hours+' wet forecast hour(s)</p></div><strong style="font-size:22px;white-space:nowrap">'+amount(r.rain)+' mm</strong></article>').join('');
   }
   setStatus('Updated '+new Date().toLocaleString('en-ZM',{hour:'2-digit',minute:'2-digit',day:'numeric',month:'short'})+' CAT · Open-Meteo hourly forecast · 116 districts checked.');
  }catch(err){
   root.innerHTML='<div class="warning-note">Could not load the complete district forecast: '+esc(err.message)+'. Please refresh when the connection is available. No estimated values are substituted.</div>';
   setStatus('District forecast unavailable.');
  }finally{refresh.disabled=false;refresh.textContent='↻ Refresh list';}
 }
 refresh.addEventListener('click',load);
 document.querySelector('[data-page="rain24"]')?.addEventListener('click',()=>{initRainMap();load();});
 load();
 setInterval(load,30*60*1000);
})();