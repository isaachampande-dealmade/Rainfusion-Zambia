/* RainFusion Zambia 4.1 — observed radar (where available) + seven-day model rainfall forecast.
   Observed radar is a past-observation layer; the 7-day view is numerical weather-model guidance. */
(()=>{
 const $=id=>document.getElementById(id),status=$('radarStatus'),mapNode=$('rainMap');
 if(!mapNode)return;
 const bounds={south:-18.2,north:-8.0,west:21.8,east:33.8},rows=6,cols=7,points=[];
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)points.push({lat:bounds.north+(bounds.south-bounds.north)*r/(rows-1),lon:bounds.west+(bounds.east-bounds.west)*c/(cols-1)});
 let map=null,forecastLayers=[],radarLayer=null,frames={ecmwf:[],gfs:[]},times=[],radarFrames=[],hour=0,model='blend',mode='forecast',playing=false,timer=null;
 const daySelect=$('radarDay'),hourSlider=$('radarHour'),hourLabel=$('radarHourLabel'),modeSelect=$('radarMode');
 const fmt=n=>Number.isFinite(n)?(n<10?n.toFixed(1):Math.round(n)):'—';
 const color=mm=>mm>=20?'#a50026':mm>=10?'#f46d43':mm>=5?'#fdae61':mm>=1?'#74add1':'#d9eef7';
 function setStatus(s){status.textContent=s;}
 function initMap(){
  function initMap(){
  if(!window.L){
    setStatus('Map library could not load. Check your internet connection and refresh.');
    return false;
  }

  map=L.map('rainMap',{
    zoomControl:true,
    scrollWheelZoom:false
  }).setView([-13.5,27.8],5);

  const street=L.tileLayer(
    'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    {
      maxZoom:18,
      attribution:'© OpenStreetMap contributors'
    }
  );

  const satellite=L.tileLayer(
    'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    {
      maxZoom:18,
      attribution:'Tiles © Esri, Maxar, Earthstar Geographics'
    }
  );

  satellite.addTo(map);

  L.control.layers({
    'Satellite View':satellite,
    'Street Map':street
  }).addTo(map);

  map.fitBounds([
    [bounds.south,bounds.west],
    [bounds.north,bounds.east]
  ]);

  return true;
}
 function clearMapLayers(){forecastLayers.forEach(l=>map.removeLayer(l));forecastLayers=[];if(radarLayer){map.removeLayer(radarLayer);radarLayer=null;}}
 function urlFor(which){
  const p=new URLSearchParams({latitude:points.map(x=>x.lat.toFixed(3)).join(','),longitude:points.map(x=>x.lon.toFixed(3)).join(','),hourly:'precipitation',forecast_days:'7',timezone:'Africa/Lusaka',models:which==='ecmwf'?'ecmwf_ifs025':'gfs_seamless'});
  return 'https://api.open-meteo.com/v1/forecast?'+p.toString();
 }
 async function fetchModel(which){const res=await fetch(urlFor(which),{cache:'no-store'});if(!res.ok)throw new Error(which.toUpperCase()+' forecast request failed ('+res.status+')');const json=await res.json(),arr=Array.isArray(json)?json:[json];if(arr.length!==points.length)throw new Error('The forecast service returned an incomplete map grid.');return arr;}
 function buildDays(){daySelect.innerHTML='';for(let d=0;d<7;d++){const idx=Math.min(d*24,times.length-1),date=new Date(times[idx]),o=document.createElement('option');o.value=idx;o.textContent=date.toLocaleDateString('en-ZM',{weekday:'long',day:'numeric',month:'short'});daySelect.append(o);}}
 function drawForecast(){
  if(!map||!times.length)return;clearMapLayers();
  points.forEach((pt,i)=>{const av=frames.ecmwf?.[i]?.hourly?.precipitation?.[hour],bv=frames.gfs?.[i]?.hourly?.precipitation?.[hour];let val=model==='ecmwf'?av:model==='gfs'?bv:(Number.isFinite(av)&&Number.isFinite(bv)?(av+bv)/2:Number.isFinite(av)?av:bv);if(!Number.isFinite(val))return;
   const c=color(val),circle=L.circle([pt.lat,pt.lon],{radius:39000,color:c,weight:1,opacity:.85,fillColor:c,fillOpacity:Math.min(.78,.2+val/32)}).bindTooltip(`${fmt(val)} mm · ${model==='blend'?'ECMWF/GFS blend':model.toUpperCase()}`);circle.addTo(map);forecastLayers.push(circle);
  });
  const date=times[hour]?new Date(times[hour]):null;hourLabel.textContent=date?date.toLocaleString('en-ZM',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hour12:false})+' · forecast hour '+hour+' / '+(times.length-1):'—';
  hourSlider.max=times.length-1;hourSlider.value=hour;daySelect.disabled=false;$('radarModel').disabled=!(frames.ecmwf&&frames.gfs);
 }
 async function loadForecast(){setStatus('Loading seven-day rainfall forecast grid for Zambia…');$('radarLoad').disabled=true;
  try{const results=await Promise.allSettled([fetchModel('ecmwf'),fetchModel('gfs')]);frames.ecmwf=results[0].status==='fulfilled'?results[0].value:null;frames.gfs=results[1].status==='fulfilled'?results[1].value:null;if(!frames.ecmwf&&!frames.gfs)throw new Error('Both forecast models are unavailable. Try again later.');const source=frames.ecmwf||frames.gfs;times=source[0].hourly.time;if(!times?.length)throw new Error('No hourly forecast times were returned.');hour=Math.min(hour,times.length-1);buildDays();drawForecast();setStatus(`${points.length} Zambia forecast grid points · ${frames.ecmwf&&frames.gfs?'ECMWF + GFS available':frames.ecmwf?'ECMWF only':'GFS only'} · updated ${new Date().toLocaleTimeString('en-ZM',{hour:'2-digit',minute:'2-digit'})}. Forecast uncertainty increases toward days 5–7.`);
  }catch(err){setStatus(err.message+' No observed radar data is substituted.');}finally{$('radarLoad').disabled=false;}}
 async function loadObservedRadar(){setStatus('Loading latest available observed radar frames…');$('radarLoad').disabled=true;
  try{const res=await fetch('https://api.rainviewer.com/public/weather-maps.json',{cache:'no-store'});if(!res.ok)throw new Error('Observed radar feed unavailable ('+res.status+').');const data=await res.json();radarFrames=(data.radar?.past||[]).slice(-13);if(!radarFrames.length)throw new Error('No observed radar frames are currently published.');clearMapLayers();daySelect.disabled=true;$('radarModel').disabled=true;hour=radarFrames.length-1;hourSlider.max=radarFrames.length-1;hourSlider.value=hour;drawObservedRadar();setStatus(`Observed radar frames loaded: ${radarFrames.length} recent scans. Coverage over Zambia may be sparse or unavailable; blank areas mean no radar return/coverage, not confirmed dry weather. Updated ${new Date(data.generated*1000).toLocaleTimeString('en-ZM',{hour:'2-digit',minute:'2-digit'})}.`);
  }catch(err){setStatus(err.message+' Switch to the 7-day forecast for model-based rainfall guidance.');}finally{$('radarLoad').disabled=false;}}
 function drawObservedRadar(){if(!map||!radarFrames.length)return;clearMapLayers();const frame=radarFrames[hour];const url='https://tilecache.rainviewer.com'+frame.path+'/256/{z}/{x}/{y}/2/1_0.png';radarLayer=L.tileLayer(url,{tileSize:256,opacity:.72, maxZoom:7,attribution:'Radar: <a href="https://www.rainviewer.com/" target="_blank" rel="noopener">RainViewer</a>'}).addTo(map);const date=new Date(frame.time*1000);hourLabel.textContent='Observed scan · '+date.toLocaleString('en-ZM',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hour12:false})+' · scan '+(hour+1)+' / '+radarFrames.length;hourSlider.max=radarFrames.length-1;hourSlider.value=hour;}
 async function load(){if(!map&&!initMap())return;if(mode==='observed')await loadObservedRadar();else await loadForecast();}
 function stop(){playing=false;clearInterval(timer);$('radarPlay').textContent='▶ Play';}
 daySelect.addEventListener('change',()=>{if(mode!=='forecast')return;hour=Number(daySelect.value);drawForecast();});
 hourSlider.addEventListener('input',()=>{hour=Number(hourSlider.value);if(mode==='observed')drawObservedRadar();else{daySelect.selectedIndex=Math.min(6,Math.floor(hour/24));drawForecast();}});
 $('radarModel').addEventListener('change',e=>{model=e.target.value;if(mode==='forecast')drawForecast();});
 modeSelect.addEventListener('change',e=>{stop();mode=e.target.value;document.getElementById('forecastControls').hidden=mode==='observed';document.getElementById('rainLegend').hidden=mode==='observed';load();});
 $('radarLoad').addEventListener('click',load);
 $('radarPlay').addEventListener('click',()=>{if(playing){stop();return;}if(mode==='observed'?!radarFrames.length:!times.length)return;playing=true;$('radarPlay').textContent='Ⅱ Pause';timer=setInterval(()=>{hour=(hour+1)%(mode==='observed'?radarFrames.length:times.length);if(mode==='observed')drawObservedRadar();else{daySelect.selectedIndex=Math.min(6,Math.floor(hour/24));drawForecast();}},mode==='observed'?700:850);});
 document.querySelectorAll('.tab').forEach(btn=>btn.addEventListener('click',()=>{if(btn.dataset.page==='radar'&&map)setTimeout(()=>map.invalidateSize(),100);}));
 load();
})();
