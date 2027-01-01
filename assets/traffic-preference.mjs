// Store only the visitor's explicit preference; this privacy page itself is not counted.
const key="gsAggregateTrafficDisabled";
for(const button of document.querySelectorAll("[data-traffic-pref]")){
  button.addEventListener("click",()=>{
    const off=button.dataset.trafficPref==="disable";
    const status=document.getElementById("traffic-pref-"+button.dataset.lang);
    try{
      if(off){localStorage.setItem(key,"1");localStorage.removeItem("gsTrafficDailyToken");localStorage.removeItem("gsTrafficTestDailyToken");}else localStorage.removeItem(key);
      status.textContent=button.dataset.lang==="mr"?(off?"एकत्रित मोजणी बंद केली.":"एकत्रित मोजणी पुन्हा सुरू केली."):(off?"Aggregate counting is disabled on this browser.":"Aggregate counting is enabled on this browser.");
    }catch{status.textContent=button.dataset.lang==="mr"?"सेटिंग जतन करता आली नाही.":"Unable to save preference in this browser.";}
  });
}
