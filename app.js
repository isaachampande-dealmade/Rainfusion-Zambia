"use strict";
const locations={
 "Lusaka":[-15.4167,28.2833],"Chilanga":[-15.55,28.3],"Kafue":[-15.77,28.18],"Chongwe":[-15.33,28.68],
 "Chakanza":[-16.173671,27.977073],"Chikankata":[-16.05,27.8],"Mazabuka":[-15.856,27.748],"Choma":[-16.808,26.987],
 "Livingstone":[-17.842,25.854],"Monze":[-16.283,27.483],"Kalomo":[-17.03,26.48],"Kabwe":[-14.446,28.446],
 "Kapiri Mposhi":[-13.97,28.68],"Ndola":[-12.958,28.636],"Kitwe":[-12.802,28.214],"Chingola":[-12.53,27.85],
 "Mufulira":[-12.55,28.24],"Luanshya":[-13.14,28.4],"Mpongwe":[-13.52,28.15],"Chililabombwe":[-12.37,27.82],
 "Chipata":[-13.6333,32.65],"Katete":[-14.06,32.05],"Petauke":[-14.2426,31.3253],"Kasama":[-10.2129,31.1808],
 "Mansa":[-11.1998,28.8943],"Samfya":[-11.36,29.56],"Solwezi":[-12.1833,26.4],"Mongu":[-15.25,23.15],
 "Sesheke":[-17.4759,24.2968],"Mpika":[-11.8343,31.4529],"Isoka":[-10.16,32.63],"Chinsali":[-10.55,32.07],
 "Zambezi":[-13.54,23.1],"Mwinilunga":[-11.74,24.43],"Kaoma":[-14.8,24.8],"Lukulu":[-14.37,23.25],
 "Siavonga":[-16.5382,28.7085],"Sinazongwe":[-17.26,27.46]
};
const $=id=>document.getElementById(id);
const fmt=n=>Number.isFinite(n)?(n<10?n.toFixed(1):Math.round(n)):"--";
const place=$("place");
Object.keys(locations).sort().forEach(name=>{const opt=document.createElement("option");opt.value=name;opt.textContent=name;place.append(opt)});
place.value="Kitwe";
document.querySelectorAll(".tab").forEach(btn=>btn.addEventListener("click",()=>{
 document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b===btn));
 document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id===btn.dataset.page));
}));
function endpoint(provider,lat,lon){
 const p=new URLSearchParams({latitude:lat,longitude:lon,hourly:"precipitation,precipitation_probability,temperature_2m,wind_speed_10m",daily:"precipitation_sum,precipitation_probability_max,temperature_2m_max,temperature_2m_min,wind_speed_10m_max,et0_fao_evapotranspiration",forecast_days:"7",timezone:"Africa/Lusaka"});
 p.set("models",provider==="ecmwf"?"ecmwf_ifs025":"ncep_gfs_seamless");
 return `https://api.open-meteo.com/v1/forecast?${p.toString()}`;
}
const dashboardRequests=new Map();
async function getModel(provider,lat,lon){
 if(dashboardRequests.has(provider))return dashboardRequests.get(provider);
 const request=(async()=>{
  const key='rfz-dashboard-'+provider+'-'+lat.toFixed(2)+'-'+lon.toFixed(2);
  try{
   const cached=JSON.parse(localStorage.getItem(key)||'null');
   if(cached&&cached.data&&cached.data.hourly&&cached.data.daily&&Date.now()-cached.savedAt<30*60*1000)return cached.data;
  }catch{}
  const p=new URLSearchParams({
   latitude:lat,longitude:lon,
   hourly:'precipitation,precipitation_probability,temperature_2m,wind_speed_10m',
   daily:'precipitation_sum,precipitation_probability_max,temperature_2m_max,temperature_2m_min,wind_speed_10m_max,et0_fao_evapotranspiration',
   forecast_days:'7',timezone:'Africa/Lusaka',
   models:provider==='ecmwf'?'ecmwf_ifs025':'ncep_gfs_seamless'
  });
  const response=await fetch('https://api.open-meteo.com/v1/forecast?'+p.toString(),{cache:'no-store'});
  if(!response.ok)throw new Error(provider.toUpperCase()+' forecast service HTTP '+response.status+'. '+(response.status===429?'The API rate limit may have been reached.':'Please retry later.'));
  const data=await response.json();
  if(data.error||!data.hourly||!data.daily)throw new Error(data.reason||provider.toUpperCase()+' forecast response incomplete');
  data._rainfusionModel=provider;
  try{localStorage.setItem(key,JSON.stringify({savedAt:Date.now(),data}));}catch{}
  return data;
 })();
 dashboardRequests.set(provider,request);
 try{return await request;}finally{if(dashboardRequests.get(provider)===request)dashboardRequests.delete(provider);}
}
function next24(data){
 const now=Date.now(),indices=data.hourly.time.map((time,i)=>({time:new Date(time).getTime(),i})).filter(x=>x.time>=now-3600000&&x.time<now+86400000).map(x=>x.i);
 const sum=key=>indices.reduce((s,i)=>s+(Number(data.hourly[key]?.[i])||0),0);
 const values=key=>indices.map(i=>data.hourly[key]?.[i]).filter(Number.isFinite);
 const probabilities=values("precipitation_probability"),temps=values("temperature_2m"),winds=values("wind_speed_10m");
 return {indices,rain:sum("precipitation"),prob:probabilities.length?Math.max(...probabilities):null,temp:temps.length?[Math.min(...temps),Math.max(...temps)]:null,wind:winds.length?Math.max(...winds):null};
}
function blendedDays(a,b){
 return a.daily.time.map((date,i)=>{
  const x=a.daily.precipitation_sum[i],y=b.daily.precipitation_sum[i];
  const rain=Number.isFinite(x)&&Number.isFinite(y)?(x+y)/2:Number.isFinite(x)?x:Number.isFinite(y)?y:0;
  const ps=[a.daily.precipitation_probability_max?.[i],b.daily.precipitation_probability_max?.[i]].filter(Number.isFinite);
  return {date,rain,prob:ps.length?ps.reduce((s,v)=>s+v,0)/ps.length:null};
 });
}
function interpretation(mm){
 if(mm<0.1)return "Little or no measurable rainfall is indicated in the next 24 hours.";
 if(mm<5)return "Light rainfall is indicated. It may provide limited moisture; check soil conditions before changing field plans.";
 if(mm<20)return "Moderate rainfall is indicated. Monitor soil moisture and plan field activities around expected showers.";
 if(mm<50)return "Substantial rainfall is indicated. Check drainage, low-lying fields and access routes for possible waterlogging.";
 return "Heavy rainfall is indicated. Check drainage and follow official local weather alerts and safety advice.";
}
function farmingAdvice(days,eto){
 const next3=days.slice(0,3).reduce((s,d)=>s+d.rain,0);
 let title,note,plantDetail,fieldOps;
 if(next3>=20){title="Rainfall opportunity indicated";note="Rain is forecast in the next three days. Check soil moisture and drainage before field work.";plantDetail="Rainfall may improve seedbed moisture. Confirm adequate and sustained soil moisture at field level before planting.";fieldOps="Consider delaying operations on saturated or waterlogged fields. Keep drainage channels clear.";}
 else if(next3>=5){title="Some rainfall is indicated";note="Rain may add soil moisture but may not meet crop needs. Check soil moisture and plan irrigation.";plantDetail="Some rainfall is expected, but confirm moisture depth and consistency before planting.";fieldOps="Schedule field work around showers and avoid compacting wet soil.";}
 else{title="Dry conditions indicated";note="Little rain is forecast over the next three days. Review irrigation needs and crop growth stage.";plantDetail="Dry weather is indicated. Avoid relying on forecast rainfall alone for planting decisions.";fieldOps="Dryer conditions may offer a better field-work window, subject to actual soil and field conditions.";}
 return {title,note,plantDetail,fieldOps,next3,eto};
}
function renderHourly(data,summary){
 const h=data.hourly,indices=summary.indices.filter((_,i)=>i%3===0).slice(0,8);
 if(!indices.length){$("hourly").textContent="Hourly data unavailable.";return;}
 const max=Math.max(0.5,...indices.map(i=>Number(h.precipitation[i])||0));
 $("hourly").classList.remove("skeleton");
 $("hourly").innerHTML=indices.map(i=>{
  const mm=Number(h.precipitation[i])||0,ht=Math.max(3,Math.min(100,mm/max*100));
  const time=new Date(h.time[i]).toLocaleTimeString("en-ZM",{hour:"numeric",hour12:true}).replace(" ","");
  return `<div class="hour" title="${time}: ${fmt(mm)} mm"><span class="hour-mm">${fmt(mm)}</span><div class="hour-bar" style="height:${ht}%"></div><span class="hour-time">${time}</span></div>`;
 }).join("");
}
function renderDays(days){
 const max=Math.max(5,...days.map(d=>d.rain));
 $("days").classList.remove("skeleton");
 $("days").innerHTML=days.map((d,i)=>{
  const day=i===0?"Today":new Date(d.date+"T12:00:00").toLocaleDateString("en-ZM",{weekday:"short"});
  const width=Math.max(0,Math.min(100,d.rain/max*100));
  return `<div class="day-row"><span class="day-name">${day}</span><div class="track" aria-label="${fmt(d.rain)} millimetres"><div class="track-fill" style="width:${width}%"></div></div><span class="day-rain">${fmt(d.rain)} mm</span><span class="day-prob">${d.prob===null?"—":Math.round(d.prob)+"%"}</span></div>`;
 }).join("");
}
function setModel(prefix,summary,available){
 $(prefix+"Status").textContent=available?"Available":"Unavailable";
 $(prefix+"Rain").textContent=summary?fmt(summary.rain)+" mm":"Unavailable";
 $(prefix+"Prob").textContent=summary?.prob==null?"N/A":Math.round(summary.prob)+"%";
 $(prefix+"Bar").style.width=summary?Math.min(100,summary.rain/50*100)+"%":"0%";
}
function renderFarm(days,e,g){
 const eto=e?.daily.et0_fao_evapotranspiration?.[0]??g?.daily.et0_fao_evapotranspiration?.[0];
 const advice=farmingAdvice(days,eto);
 $("plant").textContent=advice.title;$("farmNote").textContent=advice.note;
 $("plantDetail").textContent=advice.plantDetail;$("fieldOps").textContent=advice.fieldOps;
 $("water").textContent=Number.isFinite(eto)?`Reference evapotranspiration (ET₀) is about ${fmt(eto)} mm/day. Compare this with effective rainfall, crop stage and soil moisture before scheduling irrigation.`:"Reference evapotranspiration is unavailable. Check soil moisture and crop water requirements before scheduling irrigation.";
 $("risk").textContent=advice.next3>=50?"High rainfall total indicated over three days. Inspect drainage and monitor official alerts.":advice.next3>=20?"Meaningful rainfall is indicated. Check low-lying areas and field access.":"No strong three-day rainfall signal. Monitor changing forecasts and local conditions.";
}
async function load(){
 const coords=locations[place.value];if(!coords)return;
 $("refresh").disabled=true;$("refresh").textContent="Loading…";$("error").classList.remove("show");
 $("updated").textContent="Retrieving independent ECMWF and GFS forecasts…";
 $("placeTitle").textContent=place.value+", Zambia";
 const results=await Promise.allSettled([getModel("ecmwf",...coords),getModel("gfs",...coords)]);
 try{
  const e=results[0].status==="fulfilled"?results[0].value:null,g=results[1].status==="fulfilled"?results[1].value:null;
  if(!e&&!g){ const why=results.map((r,i)=>`${i===0?"ECMWF":"GFS"}: ${r.status==="rejected"?(r.reason?.message||String(r.reason)):"no usable data"}`).join(" | "); throw new Error(`Forecast feeds unavailable — ${why}`); }
  const ev=e?next24(e):null,gv=g?next24(g):null;
  const mm=ev&&gv?(ev.rain+gv.rain)/2:ev?ev.rain:gv.rain;
  const probs=[ev?.prob,gv?.prob].filter(Number.isFinite),prob=probs.length?probs.reduce((a,b)=>a+b,0)/probs.length:null;
  const delta=ev&&gv?Math.abs(ev.rain-gv.rain):null;
  $("rain").innerHTML=`${fmt(mm)} <small>mm</small>`;$("prob").textContent=prob===null?"N/A":Math.round(prob)+"%";
  $("agreement").textContent=delta===null?"1 model":delta<2?"High":delta<8?"Moderate":"Low";
  $("signal").textContent=delta===null?"Single model":mm>=20?"Wet signal":mm>=5?"Rain signal":"Low rain signal";
  $("weatherIcon").textContent=mm>=20?"🌧️":mm>=5?"🌦️":"🌤️";
  $("interpret").textContent=interpretation(mm);
  const temps=[ev?.temp,gv?.temp].filter(Boolean),winds=[ev?.wind,gv?.wind].filter(Number.isFinite);
  $("temp").textContent=temps.length?`${fmt(Math.min(...temps.map(t=>t[0])))}°–${fmt(Math.max(...temps.map(t=>t[1])))}°`:"N/A";
  $("wind").textContent=winds.length?fmt(Math.max(...winds)):"N/A";
  setModel("e",ev,!!e);setModel("g",gv,!!g);
  const days=e&&g?blendedDays(e,g):(e||g).daily.time.map((date,i)=>({date,rain:Number((e||g).daily.precipitation_sum[i])||0,prob:(e||g).daily.precipitation_probability_max?.[i]??null}));
  window.rfzLatestDays=days;renderDays(days);renderFarm(days,e,g);updateCropForecast(days);updateDrySpellRisk(days);
  renderHourly(e||g,next24(e||g));
  const coverage=e&&g?"ECMWF IFS 0.25° + NOAA GFS":"Single model only · "+(e?"ECMWF IFS":"NOAA GFS");
  $("updated").textContent=`Updated ${new Date().toLocaleTimeString("en-ZM",{hour:"2-digit",minute:"2-digit"})} · ${coverage} · cached 30 min`;
 }catch(err){
  $("error").textContent=err.message+" No sample values are substituted for missing live forecasts.";
  $("error").classList.add("show");$("updated").textContent="Forecast unavailable";
 }finally{$("refresh").disabled=false;$("refresh").textContent="↻ Refresh";}
}
$("refresh").addEventListener("click",load);place.addEventListener("change",load);
$("locate").addEventListener("click",()=>{
 if(!navigator.geolocation){$("error").textContent="Location services are not supported by this browser. Choose a town from the list."; $("error").classList.add("show");return;}
 $("locate").disabled=true;$("locate").textContent="Locating…";
 navigator.geolocation.getCurrentPosition(position=>{
  const {latitude,longitude}=position.coords;
  let nearest=Object.entries(locations).map(([name,[lat,lon]])=>({name,d:(lat-latitude)**2+(lon-longitude)**2})).sort((a,b)=>a.d-b.d)[0];
  place.value=nearest.name;load();
  $("updated").textContent=`Nearest listed location: ${nearest.name} · forecast uses town coordinates`;
  $("locate").disabled=false;$("locate").textContent="◎ Locate";
 },()=>{
  $("error").textContent="Could not access your location. Check browser permission or select a town manually.";
  $("error").classList.add("show");$("locate").disabled=false;$("locate").textContent="◎ Locate";
 },{enableHighAccuracy:false,timeout:10000,maximumAge:300000});
});
// Initial load is triggered once after dashboard enhancements are registered.


// RainFusion Zambia 3.0: national search, crop guidance, language labels and alert preferences.
const provinces={
 "Central":["Kabwe","Kapiri Mposhi","Mkushi","Serenje","Mumbwa"],
 "Copperbelt":["Kitwe","Ndola","Chingola","Mufulira","Luanshya","Mpongwe","Chililabombwe"],
 "Eastern":["Chipata","Katete","Petauke","Lundazi","Nyimba","Chadiza"],
 "Luapula":["Mansa","Samfya","Nchelenge","Kawambwa","Mwense"],
 "Lusaka":["Lusaka","Chongwe","Kafue","Chilanga","Rufunsa"],
 "Muchinga":["Mpika","Chinsali","Isoka","Nakonde","Shiwang'andu"],
 "Northern":["Kasama","Mbala","Mpulungu","Mungwi","Luwingu"],
 "North-Western":["Solwezi","Mwinilunga","Zambezi","Kabompo","Kasempa"],
 "Southern":["Choma","Livingstone","Mazabuka","Monze","Kalomo","Siavonga","Sinazongwe"],
 "Western":["Mongu","Kaoma","Lukulu","Sesheke","Senanga","Kalabo"]
};
const extraLocations={
 "Mkushi":[-13.62,29.39],"Serenje":[-13.23,30.24],"Mumbwa":[-14.98,27.06],"Lundazi":[-12.29,33.18],"Nyimba":[-14.56,30.82],"Chadiza":[-14.07,32.44],
 "Nchelenge":[-9.35,28.74],"Kawambwa":[-9.79,29.08],"Mwense":[-10.38,28.70],"Rufunsa":[-15.0,29.2],"Nakonde":[-9.34,32.75],"Shiwang'andu":[-10.89,31.57],
 "Mbala":[-8.84,31.37],"Mpulungu":[-8.76,31.11],"Mungwi":[-10.17,31.37],"Luwingu":[-10.26,29.93],"Kabompo":[-13.59,24.20],"Kasempa":[-13.54,25.85],
 "Senanga":[-16.12,23.27],"Kalabo":[-14.99,22.68],"Chavuma":[-13.07,22.68],"Mufumbwe":[-13.68,24.80],"Chilubi":[-11.08,29.89],"Chiengi":[-9.30,28.73]
};
Object.assign(locations,extraLocations);
const cropData={
 "Maize":{window:"Main rain-fed planting is commonly around November–December after effective rainfall onset; avoid planting into a dry spell.",watch:"Watch for a reliable soil-wetting event, then monitor dry spells during establishment, flowering and grain fill.",check:"Use certified seed suited to the zone; prepare a moist, well-drained seedbed and follow local spacing and fertilizer guidance.",calendar:"Land preparation: Sep–Nov · Planting: Nov–Dec · Weeding: Dec–Jan · Harvest: Apr–Jul."},
 "Soybean":{window:"Often planted early in the rainy season, commonly November–December; cultivar maturity and local rainfall onset matter.",watch:"Avoid waterlogging; moisture is important at flowering and pod filling.",check:"Use suitable inoculant where recommended, quality seed and locally advised planting density.",calendar:"Prepare: Oct–Nov · Plant: Nov–Dec · Weed: Dec–Jan · Harvest: Apr–Jun."},
 "Groundnuts":{window:"Typically planted with established rains, often November–December, depending on variety and district.",watch:"Maintain moisture during flowering and pegging; prolonged wetness near maturity can complicate drying.",check:"Use clean seed, rotate crops and avoid damaging pegs during weeding.",calendar:"Prepare: Oct–Nov · Plant: Nov–Dec · Weed: Dec–Jan · Harvest: Mar–May."},
 "Cotton":{window:"Planting is generally early in the rainy season; follow seed-company and extension timing for the local variety.",watch:"Rainfall distribution matters for establishment and boll development; avoid waterlogged fields.",check:"Use approved seed and follow integrated pest management and district extension recommendations.",calendar:"Prepare: Oct–Nov · Plant: Nov–Dec · Scout: Dec–Mar · Pick: May–Aug."},
 "Rice":{window:"Rain-fed lowland rice is planted with dependable water availability; irrigated schedules differ by scheme.",watch:"Assess field water supply, bunds and drainage; heavy rainfall can cause flooding.",check:"Use locally recommended varieties and manage weeds early; consult irrigation-scheme guidance.",calendar:"Nursery/land prep: Oct–Nov · Establish: Nov–Jan · Harvest: Apr–Jun."},
 "Sorghum":{window:"Often sown after effective rains begin; choose a variety and planting date suited to local season length.",watch:"Relatively drought tolerant but establishment and flowering still benefit from well-distributed moisture.",check:"Use clean seed, timely thinning and early weed control.",calendar:"Plant: Nov–Dec · Weed: Dec–Jan · Harvest: Apr–Jun."},
 "Millet":{window:"Plant after effective rainfall onset; well suited to some drier areas with shorter-season varieties.",watch:"Watch for dry spells at establishment and protect soil moisture.",check:"Use adapted seed, timely thinning and early weed management.",calendar:"Plant: Nov–Dec · Weed: Dec–Jan · Harvest: Apr–Jun."},
 "Cassava":{window:"Planting material can be established with the onset of rains; timing varies with access to healthy cuttings.",watch:"Avoid planting into very dry soil; ensure drainage in wet sites.",check:"Use healthy disease-free cuttings and recommended spacing; maintain weed control during establishment.",calendar:"Plant: Oct–Jan · Weed: first 3–4 months · Harvest: commonly 9–18 months, variety dependent."},
 "Beans":{window:"Common beans are often planted early in the rainy season; a second crop may be possible where water and season allow.",watch:"Avoid prolonged leaf wetness and waterlogging; monitor flowering and pod filling moisture.",check:"Use disease-free seed and rotate fields; scout for pests and diseases.",calendar:"Plant: Nov–Dec · Weed: Dec–Jan · Harvest: Feb–Apr."},
 "Sunflower":{window:"Generally planted after effective rains begin; select maturity length for the local rainfall season.",watch:"Establishment and flowering need moisture; avoid saturated soils.",check:"Use adapted varieties, maintain plant population and scout for birds and pests.",calendar:"Plant: Nov–Dec · Scout: Jan–Mar · Harvest: Apr–Jun."},
 "Sweet potato":{window:"Plant vines when soil moisture is adequate; planting windows can extend where moisture is available.",watch:"Avoid dry establishment conditions and waterlogged ridges.",check:"Use healthy vines, ridges where appropriate and clean planting material.",calendar:"Plant: Nov–Feb · Weed: early growth · Harvest: variety and market dependent."},
 "Vegetables":{window:"Planting can occur year-round where irrigation is reliable; rain-fed production follows local rainfall onset.",watch:"Manage excess rain, fungal disease risk and irrigation during dry spells.",check:"Use clean seed/seedlings, crop rotation and safe integrated pest management.",calendar:"Stagger planting; align crop choice and irrigation with local market and water availability."}
};
const languageNames={en:"English",bem:"Bemba",nya:"Nyanja",ton:"Tonga",loz:"Lozi"};
const translations={
 bem:{"Weather":"Imvula","Model comparison":"Ukulinganya kwa ma-model","Farm advice":"Amashiwi ku balimi","Crops & calendar":"Imisango ya milimo","Alerts":"Imilumbe","National view":"Ifipimo fya calo","Refresh":"Sangulula","FORECAST LOCATION · ZAMBIA":"Apo mulefwaya ukumona imvula · Zambia"},
 nya:{"Weather":"Nyengo","Model comparison":"Kuyerekezera ma model","Farm advice":"Malangizo a ulimi","Crops & calendar":"Mbewu ndi kalendala","Alerts":"Zidziwitso","National view":"Dziko lonse","Refresh":"Konzanso","FORECAST LOCATION · ZAMBIA":"Malo a nyengo · Zambia"},
 ton:{"Weather":"Mbeu / Nyengo","Model comparison":"Kulinganizya ma model","Farm advice":"Kulangilila balimi","Crops & calendar":"Mbeu ne kalenda","Alerts":"Milumbe","National view":"Cisi coonse","Refresh":"Bweza buswa"},
 loz:{"Weather":"Buka","Model comparison":"Ku bapanya ma model","Farm advice":"Likezo za balimi","Crops & calendar":"Milelo ni kalendara","Alerts":"Litaba","National view":"Naha kaufela","Refresh":"Bulela hape"}
};
function applyLanguage(){
 const lang=$("language")?.value||"en",dict=translations[lang]||{};
 document.querySelectorAll(".tab").forEach(b=>{const original=b.dataset.original||b.textContent;b.dataset.original=original;b.textContent=dict[original]||original;});
 const refresh=$("refresh");if(refresh)refresh.textContent=dict.Refresh||"↻ Refresh";
 const label=document.querySelector('label[for="place"]');if(label)label.textContent=dict["FORECAST LOCATION · ZAMBIA"]||"FORECAST LOCATION · ZAMBIA";
}
$("language")?.addEventListener("change",applyLanguage);
function renderCrops(){
 const select=$("cropSelect");if(!select)return;
 Object.keys(cropData).forEach(n=>{const o=document.createElement("option");o.value=n;o.textContent=n;select.append(o)});
 const update=()=>{const d=cropData[select.value];$("cropWindow").textContent=d.window;$("cropWeather").textContent=d.watch;$("cropChecklist").textContent=d.check;$("cropCalendar").textContent=d.calendar;};
 select.addEventListener("change",()=>{update();updateCropForecast(window.rfzLatestDays||[])});update();
 const calendar=$("calendarTable");calendar.innerHTML=Object.entries(cropData).map(([n,d])=>`<div class="day-row" style="grid-template-columns:110px 1fr"><b>${n}</b><span>${d.calendar}</span></div>`).join("");
}
function updateDrySpellRisk(days){
 const title=$("drySpellTitle"),detail=$("drySpellDetail");
 if(!title||!detail||!days?.length)return;
 const next3=days.slice(0,3).reduce((s,d)=>s+(Number(d.rain)||0),0);
 const next7=days.reduce((s,d)=>s+(Number(d.rain)||0),0);
 if(next3<2){title.textContent="Strong short-term dry-spell signal";detail.textContent="Only about "+fmt(next3)+" mm is forecast over 3 days ("+fmt(next7)+" mm over 7 days). Check soil moisture and crop stage, and plan available irrigation for young crops and sensitive growth stages.";}
 else if(next3<5){title.textContent="Some dry-spell risk";detail.textContent="About "+fmt(next3)+" mm is forecast over 3 days. Rainfall may be insufficient for crop water needs. Monitor soil moisture and avoid relying on forecast rain alone for planting.";}
 else{title.textContent="No strong 3-day dry-spell signal";detail.textContent="About "+fmt(next3)+" mm is forecast over 3 days. Continue monitoring rainfall distribution, soil moisture and field conditions; totals do not guarantee useful rain at your farm.";}
}
function updateCropForecast(days){
 const select=$("cropSelect"),title=$("cropForecastTitle"),detail=$("cropForecastDetail");
 if(!select||!title||!detail||!days?.length)return;
 const crop=select.value,three=days.slice(0,3).reduce((sum,d)=>sum+(Number(d.rain)||0),0);
 const seven=days.reduce((sum,d)=>sum+(Number(d.rain)||0),0);
 const rice=crop==="Rice",vegetables=crop==="Vegetables",cassava=crop==="Cassava"||crop==="Sweet potato";
 let status,action;
 if(three>=50){status="High rainfall signal for "+crop;action="Inspect drainage and avoid field work on saturated soil. For rice, verify bunds and water control; for vegetables and root crops, protect beds and ridges from waterlogging.";}
 else if(three>=20){status="Useful rainfall may be available for "+crop;action="Check soil moisture before irrigation or field work. Delay operations where soil is saturated; monitor disease pressure in dense crops.";}
 else if(three>=5){status="Limited rainfall signal for "+crop;action="Rain may add some moisture, but check the root zone. Plan supplementary irrigation where available, especially for vegetables and crops at flowering or establishment.";}
 else{status="Dry spell signal for "+crop;action="Do not rely on forecast rain for planting. Check soil moisture and crop stage; prioritise available water for establishment, flowering and pod/grain filling.";}
 if(rice&&three>=20)action="Check field water depth, bunds and drainage; avoid uncontrolled overflow and follow the local scheme water schedule.";
 if(cassava&&three<5)action="For new cuttings or vines, ensure the planting zone is moist. Established crops may tolerate short dry spells better, but monitor young plants.";
 if(vegetables&&three<20)action="Review irrigation frequently, preferably early or late in the day, and check moisture around the active roots.";
 title.textContent=status;
 detail.textContent="Forecast for "+place.value+": about "+fmt(three)+" mm over 3 days and "+fmt(seven)+" mm over 7 days. "+action+" This is model guidance, not a field measurement.";
}
function renderNational(){
 const sel=$("provinceSelect");if(!sel)return;
 Object.keys(provinces).forEach(n=>{const o=document.createElement("option");o.value=n;o.textContent=n+" Province";sel.append(o)});
 const show=()=>{$("provincePlaces").innerHTML=provinces[sel.value].map(n=>`<article class="farm-tile" role="button" tabindex="0" data-town="${n}"><h3>${n}</h3><p>Open forecast for ${sel.value} Province</p></article>`).join("");};
 sel.addEventListener("change",show);show();
 $("provincePlaces").addEventListener("click",e=>{const tile=e.target.closest("[data-town]");if(tile){const n=tile.dataset.town;if(locations[n]){place.value=n;load();document.querySelector('[data-page="weather"]').click();}else searchTown(n);}});
}
async function searchTown(q){
 const status=$("updated");status.textContent="Searching Zambia place names…";
 try{
  const url="https://geocoding-api.open-meteo.com/v1/search?"+new URLSearchParams({name:q,count:10,language:"en",format:"json"});
  const r=await fetch(url);if(!r.ok)throw new Error("Place search is unavailable");
  const data=await r.json(),items=(data.results||[]).filter(x=>x.country_code==="ZM");
  if(!items.length)throw new Error("No Zambia match found. Try a district or nearby town name.");
  const chosen=items[0],name=chosen.name+(chosen.admin1?", "+chosen.admin1:"");
  locations[name]=[chosen.latitude,chosen.longitude];
  const opt=document.createElement("option");opt.value=name;opt.textContent=name+" · Zambia";place.append(opt);place.value=name;load();
 }catch(e){$("error").textContent=e.message;$("error").classList.add("show");status.textContent="Place search unsuccessful";}
}
$("searchPlace")?.addEventListener("click",()=>{const q=$("placeSearch").value.trim();if(q)searchTown(q)});
$("placeSearch")?.addEventListener("keydown",e=>{if(e.key==="Enter")$("searchPlace").click()});
function saveAlertSettings(){
 const settings={phone:$("smsPhone").value.trim(),endpoint:$("smsEndpoint").value.trim(),consent:$("smsConsent").checked};
 localStorage.setItem("rfz3-alerts",JSON.stringify(settings));
 $("smsStatus").textContent=settings.consent&&settings.phone&&settings.endpoint?"SMS preferences saved. Delivery still requires a working HTTPS webhook and SMS provider.":"Settings saved locally; complete phone, endpoint and consent to enable SMS delivery.";
}
try{const s=JSON.parse(localStorage.getItem("rfz3-alerts")||"{}");$("smsPhone").value=s.phone||"";$("smsEndpoint").value=s.endpoint||"";$("smsConsent").checked=!!s.consent;}catch{}
$("saveSms")?.addEventListener("click",saveAlertSettings);
$("enableWeb")?.addEventListener("click",async()=>{
 if(!("Notification" in window)){$("webStatus").textContent="This browser does not support notifications.";return;}
 const permission=await Notification.requestPermission();$("webStatus").textContent=permission==="granted"?"Website notifications enabled on this device.":"Notification permission was not granted.";
});
async function sendForecastAlerts(mm,placeName){
 const threshold=Number($("alertThreshold")?.value||20),key=`rfz3-last-${placeName}`;
 const settings=(()=>{try{return JSON.parse(localStorage.getItem("rfz3-alerts")||"{}")}catch{return {}}})();
 if(mm>=threshold&&("Notification" in window)&&Notification.permission==="granted"&&localStorage.getItem(key)!=="sent"){
  try{const reg=await navigator.serviceWorker?.ready;if(reg)await reg.showNotification("RainFusion Zambia rainfall alert",{body:`${placeName}: forecast rainfall ${fmt(mm)} mm in the next 24 hours. Check local conditions and official alerts.`,icon:"icon-192.png"});else new Notification("RainFusion Zambia rainfall alert",{body:`${placeName}: ${fmt(mm)} mm forecast in 24 hours.`});localStorage.setItem(key,"sent");}catch{}
 }
 if(mm<threshold)localStorage.removeItem(key);
 if(mm>=threshold&&settings.consent&&settings.phone&&/^https:\/\//i.test(settings.endpoint)){
  const sentKey=`rfz3-sms-${placeName}-${new Date().toISOString().slice(0,10)}`;
  if(!localStorage.getItem(sentKey)){
   try{const response=await fetch(settings.endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({to:settings.phone,location:placeName,rainfall_mm:Number(mm.toFixed(1)),threshold_mm:threshold,message:`RainFusion Zambia: ${placeName} forecast ${fmt(mm)} mm rain in 24h. Check official local alerts.`})});if(response.ok)localStorage.setItem(sentKey,"sent");else $("smsStatus").textContent="Webhook rejected the SMS request. Check your endpoint configuration.";}catch{$("smsStatus").textContent="Could not contact SMS webhook. Check connection and endpoint.";}
  }
 }
}
const originalLoad=load;
load=async function(){await originalLoad();const value=parseFloat($("rain").textContent);if(Number.isFinite(value))sendForecastAlerts(value,place.value);};
renderCrops();renderNational();applyLanguage();

load();
