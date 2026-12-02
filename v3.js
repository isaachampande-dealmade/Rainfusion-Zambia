/* RainFusion Zambia 3.0 enhancements: crop context, local-language starter labels and advisory alerts. */
(()=>{
 const $=id=>document.getElementById(id);
 const cropTips={
  "Maize":"Maize establishment depends on reliable soil moisture. Avoid planting based on one forecast alone; check effective rainfall and field moisture.",
  "Soybeans":"For soybeans, avoid waterlogged seedbeds. Use rainfall outlooks to plan planting and field access.",
  "Groundnuts":"Groundnuts need a well-drained seedbed. Heavy rain can hinder field operations and increase waterlogging risk.",
  "Cassava":"Cassava is relatively drought tolerant once established, but young cuttings need adequate moisture to establish.",
  "Rice":"For rice, compare rainfall with the water-control system and field preparation; rainfall alone does not confirm suitable water depth.",
  "Sorghum":"Sorghum is relatively drought tolerant. Use rainfall outlooks to plan establishment and monitor moisture during early growth.",
  "Millet":"Millet is suited to drier conditions, but establishment still benefits from adequate seed-zone moisture.",
  "Common beans":"Beans are sensitive to waterlogging. Plan field work around heavy rainfall and maintain drainage.",
  "Cotton":"Avoid waterlogged fields and use the forecast to plan spraying and field access windows.",
  "Wheat":"For wheat, avoid excessive moisture during sensitive growth stages and check local seasonal recommendations.",
  "Sunflower":"Sunflower can tolerate some dry spells after establishment; ensure adequate moisture during germination and early growth.",
  "Sweet potatoes":"Sweet potatoes need moisture for establishment but perform poorly in persistently waterlogged soils.",
  "Vegetables":"Vegetable crops vary widely. Check crop-specific water needs, drainage and disease pressure after prolonged wet weather."
 };
 const languageLabels={
  en:{weather:"Weather",models:"Models",farm:"Agriculture",alerts:"Alerts"},
  bem:{weather:"Impepo",models:"Imipimo",farm:"Ubucimi",alerts:"Amashiwi"},
  nya:{weather:"Nyengo",models:"Miyezo",farm:"Ulimi",alerts:"Zidziwitso"},
  ton:{weather:"Muze",models:"Milingo",farm:"Bulimi",alerts:"Milandu"},
  loz:{weather:"Buka",models:"Mikalelo",farm:"Bulimi",alerts:"Litiso"},
  kqn:{weather:"Mvula",models:"Milingilo",farm:"Bupulami",alerts:"Mafwamo"},
  lun:{weather:"Mvula",models:"Mipimo",farm:"Bupulami",alerts:"Mazu"},
  luv:{weather:"Mvula",models:"Mipimo",farm:"Bulimi",alerts:"Mazu"}
 };
 const crop=$("crop"), lang=$("language");
 if(crop){const update=()=>{$("cropAdvice").textContent=cropTips[crop.value]||cropTips.Maize;};crop.addEventListener("change",update);update();}
 if(lang){lang.addEventListener("change",()=>{const d=languageLabels[lang.value]||languageLabels.en;document.querySelectorAll(".tab").forEach(b=>{const key=b.dataset.page;b.textContent=d[key]||key;});$("languageNote").textContent=lang.value==="en"?"English is the complete interface language.":"Local-language labels are starter translations; weather and crop advice remain in English pending fluent-speaker review.";});}
 let lastAlertKey="";
 function evaluate(){
  const raw=$("rain")?.textContent||"",mm=parseFloat(raw);
  if(!Number.isFinite(mm))return;
  const threshold=Number($("rainThreshold")?.value||20),place=$("place")?.value||"selected location";
  const feed=$("alertFeed"),key=`${place}:${Math.floor(Date.now()/86400000)}:${mm>=threshold}`;
  if(mm>=threshold){
   const msg=`Rainfall signal: ${mm.toFixed(1)} mm is forecast over the next 24 hours for ${place}. Check drainage, field access and local official updates.`;
   if(feed)feed.innerHTML=`<div class="warning"><b>Rainfall advisory</b><p>${msg}</p><span class="muted">Based on the blended ECMWF/GFS forecast.</span></div>`;
   if(key!==lastAlertKey && "Notification" in window && Notification.permission==="granted"){
    try{new Notification("RainFusion Zambia weather alert",{body:msg,icon:"icon-192.png"});}catch(e){}
   }
   lastAlertKey=key;
  }else if(feed){feed.textContent=`No rainfall alert at the selected threshold (${threshold} mm / 24 hours) for ${place}. Continue monitoring updated forecasts.`;}
 }
 $("enableNotify")?.addEventListener("click",async()=>{
  if(!("Notification" in window)){$("notifyStatus").textContent="This browser does not support notifications.";return;}
  const result=await Notification.requestPermission();
  $("notifyStatus").textContent=result==="granted"?"Browser notifications enabled. Keep this site installed or open to receive in-page checks.": "Notification permission was not granted.";
  evaluate();
 });
 $("rainThreshold")?.addEventListener("change",evaluate);
 $("smsShare")?.addEventListener("click",()=>{
  const place=$("place")?.value||"Zambia",rain=$("rain")?.textContent?.trim()||"not available",prob=$("prob")?.textContent||"not available";
  const body=`RainFusion Zambia forecast for ${place}: 24-hour rainfall ${rain}; rain probability ${prob}. Check official weather alerts and field conditions.`;
  location.href=`sms:?body=${encodeURIComponent(body)}`;
 });
 document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>{if(b.dataset.page==="alerts")evaluate();}));
 const refresh=$("refresh");refresh?.addEventListener("click",()=>setTimeout(evaluate,1500));
 setInterval(evaluate,12000);
})();
