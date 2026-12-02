const locations={
"Lusaka":[-15.4167,28.2833],
"Chakanza":[-16.173671,27.977073],
"Chikankata":[-16.05,27.8],
"Mazabuka":[-15.856,27.748],
"Choma":[-16.808,26.987],
"Livingstone":[-17.842,25.854],
"Monze":[-16.283,27.483],
"Kabwe":[-14.446,28.446],
"Ndola":[-12.958,28.636],
"Kitwe":[-12.802,28.214],
"Chipata":[-13.6333,32.65],
"Kasama":[-10.2129,31.1808],
"Mansa":[-11.1998,28.8943],
"Solwezi":[-12.1833,26.4],
"Mongu":[-15.25,23.15],
"Sesheke":[-17.4759,24.2968],
"Mpika":[-11.8343,31.4529],
"Petauke":[-14.2426,31.3253],
"Siavonga":[-16.5382,28.7085],
"Chililabombwe":[-12.3667,27.8229],"Mufulira":[-12.5498,28.2400],
"Luanshya":[-13.1367,28.4166],"Chingola":[-12.52897,27.88382],
"Kalulushi":[-12.8415,28.0948],"Kitwe South":[-12.85,28.2],
"Kapiri Mposhi":[-13.9659,28.6809],"Mkushi":[-13.6202,29.3939],
"Serenje":[-13.2325,30.2352],"Mumbwa":[-14.9783,27.0619],
"Petauke":[-14.2426,31.3253],"Lundazi":[-12.2929,33.1782],
"Katete":[-14.0596,32.0500],"Nyimba":[-14.5566,30.8149],
"Chinsali":[-10.5414,32.0816],"Isoka":[-10.1606,32.6335],
"Mbala":[-8.8402,31.3659],"Mpulungu":[-8.7623,31.1141],
"Samfya":[-11.3649,29.5565],"Kawambwa":[-9.7915,29.0791],
"Nchelenge":[-9.3451,28.7340],"Mwinilunga":[-11.7358,24.4293],
"Zambezi":[-13.5432,23.1047],"Kasempa":[-13.4584,25.8338],
"Kaoma":[-14.7833,24.8],"Kalabo":[-14.97,22.68],
"Senanga":[-16.1167,23.2667],"Mongu East":[-15.25,23.15],
"Sesheke":[-17.4759,24.2968],"Kazungula":[-17.7833,25.25],
"Namwala":[-15.75,26.45],"Itezhi-Tezhi":[-15.75,26.0],
"Kalomo":[-17.0333,26.4833],"Pemba":[-16.5167,27.2167],
"Sinazongwe":[-17.25,27.45],"Chirundu":[-16.0333,28.85],
"Luangwa":[-15.6167,30.4167]," Rufunsa":[-14.9,29.5]
};
const $=id=>document.getElementById(id), fmt=n=>Number.isFinite(n)?(n<10?n.toFixed(1):Math.round(n)):"--";
const place=$("place");Object.keys(locations).forEach(name=>{let o=document.createElement("option");o.value=name;o.textContent=name;place.append(o)});
place.value="Chikankata";
document.querySelectorAll(".tab").forEach(btn=>btn.addEventListener("click",()=>{document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b===btn));["weather","models","farm","alerts"].forEach(p=>$(p).classList.toggle("hidden",p!==btn.dataset.page));}));
function endpoint(provider,lat,lon){
 const params=new URLSearchParams({latitude:lat,longitude:lon,hourly:"precipitation,precipitation_probability,temperature_2m,wind_speed_10m",daily:"precipitation_sum,precipitation_probability_max,temperature_2m_max,temperature_2m_min,wind_speed_10m_max,et0_fao_evapotranspiration",forecast_days:7,timezone:"Africa/Lusaka"});
 if(provider==="ecmwf")params.set("models","ecmwf_ifs025");
 if(provider==="gfs")params.set("models","gfs_seamless");
 return `https://api.open-meteo.com/v1/forecast?${params}`;
}
async function getModel(provider,lat,lon){const r=await fetch(endpoint(provider,lat,lon),{cache:"no-store"});if(!r.ok)throw Error(`${provider.toUpperCase()} request failed (${r.status})`);const d=await r.json();if(d.error)throw Error(d.reason||"Forecast unavailable");if(!d.hourly||!d.daily)throw Error("Incomplete forecast response");return d}
function next24(d){const now=Date.now(),indices=d.hourly.time.map((t,i)=>({t:new Date(t).getTime(),i})).filter(x=>x.t>=now-3600000&&x.t<now+86400000).map(x=>x.i);const sum=k=>indices.reduce((s,i)=>s+(Number(d.hourly[k]?.[i])||0),0);const vals=k=>indices.map(i=>d.hourly[k]?.[i]).filter(Number.isFinite);const p=vals("precipitation_probability"),t=vals("temperature_2m"),w=vals("wind_speed_10m");return {rain:sum("precipitation"),prob:p.length?Math.max(...p):null,temp:t.length?[Math.min(...t),Math.max(...t)]:null,wind:w.length?Math.max(...w):null}}
function makeDays(a,b){return a.daily.time.map((date,i)=>{const x=a.daily.precipitation_sum[i],y=b.daily.precipitation_sum[i];const p=[a.daily.precipitation_probability_max?.[i],b.daily.precipitation_probability_max?.[i]].filter(Number.isFinite);return {date,rain:Number.isFinite(x)&&Number.isFinite(y)?(x+y)/2:Number.isFinite(x)?x:Number.isFinite(y)?y:0,prob:p.length?p.reduce((s,v)=>s+v,0)/p.length:null}})}
  
function interpretation(mm){
  if(mm<0.1)
    return "Little or no measurable rainfall is indicated.";

  if(mm<5)
    return "Light rainfall is indicated.";

  if(mm<20)
    return "Moderate rainfall is indicated.";

  if(mm<50)
    return "Substantial rainfall is indicated. Monitor drainage and possible waterlogging.";

  return "Heavy rainfall is indicated. Check drainage and follow official local warnings.";
}
function advice(days){
 const total=days.slice(0,3).reduce((s,d)=>s+d.rain,0);

 if(total>=20)
  return ["Rainfall opportunity indicated",
  "Rain is forecast in the next three days. Check soil moisture and inspect drainage."];

 if(total>=5)
  return ["Some rainfall is indicated",
  "Rain may add soil moisture but may not meet crop needs. Check soil moisture and plan irrigation."];

 return ["Dry conditions indicated",
 "Little rain is forecast. Review irrigation needs and crop growth stage."];
          }
function renderDays(days){const max=Math.max(5,...days.map(d=>d.rain));$("days").innerHTML=days.map((d,i)=>{const day=i===0?"Today":new Date(d.date+"T12:00:00").toLocaleDateString("en",{weekday:"short"});return `<div class="day"><span>${day}</span><div><div class="bar"><div class="fill" style="width:${Math.max(0,Math.min(100,d.rain/max*100))}%"></div></div><span class="muted">${d.prob===null?"":Math.round(d.prob)+"% chance"}</span></div><b style="text-align:right">${fmt(d.rain)}</b></div>`}).join("")}
async function load(){const [lat,lon]=locations[place.value];$("refresh").disabled=true;$("refresh").textContent="Loading…";$("error").classList.add("hidden");$("updated").textContent="Retrieving ECMWF and GFS separately…";
 const results=await Promise.allSettled([getModel("ecmwf",lat,lon),getModel("gfs",lat,lon)]);
 try{const e=results[0].status==="fulfilled"?results[0].value:null,g=results[1].status==="fulfilled"?results[1].value:null;if(!e&&!g)throw Error("Neither model feed is available. Check internet access and retry.");
 const ev=e?next24(e):null,gv=g?next24(g):null,mm=ev&&gv?(ev.rain+gv.rain)/2:ev?ev.rain:gv.rain,probs=[ev?.prob,gv?.prob].filter(Number.isFinite),prob=probs.length?probs.reduce((a,b)=>a+b,0)/probs.length:null,delta=ev&&gv?Math.abs(ev.rain-gv.rain):null;
 $("rain").innerHTML=`${fmt(mm)} <span style="font-size:18px">mm</span>`;$("prob").textContent=prob===null?"N/A":Math.round(prob)+"%";$("agreement").textContent=delta===null?"One model":delta<2?"High":delta<8?"Moderate":"Low";
 $("signal").textContent=delta===null?"Single feed":mm>=20?"Wet signal":mm>=5?"Rain signal":"Low rain signal";$("interpret").textContent=interpretation(mm);
 const temps=[ev?.temp,gv?.temp].filter(Boolean),winds=[ev?.wind,gv?.wind].filter(Number.isFinite);$("temp").textContent=temps.length?`${fmt(Math.min(...temps.map(t=>t[0])))}°–${fmt(Math.max(...temps.map(t=>t[1])))}°C`:"N/A";$("wind").textContent=winds.length?fmt(Math.max(...winds))+" km/h":"N/A";
 $("eStatus").textContent=e?"Available":"Unavailable";$("gStatus").textContent=g?"Available":"Unavailable";$("eRain").textContent=ev?fmt(ev.rain)+" mm":"Unavailable";$("gRain").textContent=gv?fmt(gv.rain)+" mm":"Unavailable";$("eProb").textContent=ev?.prob==null?"N/A":Math.round(ev.prob)+"%";$("gProb").textContent=gv?.prob==null?"N/A":Math.round(gv.prob)+"%";$("eBar").style.width=ev?Math.min(100,ev.rain/50*100)+"%":"0%";$("gBar").style.width=gv?Math.min(100,gv.rain/50*100)+"%":"0%";
 const days=makeDays(e||g,g||e);renderDays(days);const [title,note]=advice(days);$("plant").textContent=title;$("farmNote").textContent=note;
 const eto=e?.daily.et0_fao_evapotranspiration?.[0]??g?.daily.et0_fao_evapotranspiration?.[0];$("water").textContent=Number.isFinite(eto)?`Reference evapotranspiration is approximately ${fmt(eto)} mm/day. Compare this with crop water needs and effective rainfall before scheduling irrigation.`:"Check soil moisture and crop requirements; reference evapotranspiration is unavailable.";
 $("updated").textContent=`${place.value} · Updated ${new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}`;
 }catch(err){$("error").textContent=err.message+" No sample values are substituted for missing live forecasts.";$("error").classList.remove("hidden");$("updated").textContent="Forecast unavailable";}
 finally{$("refresh").disabled=false;$("refresh").textContent="↻ Refresh"}}
$("refresh").addEventListener("click",load);place.addEventListener("change",load);if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));load();
