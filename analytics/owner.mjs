const base="https://eojcvuizhvqlnoksjuur.supabase.co",key="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVvamN2dWl6aHZxbG5va3NqdXVyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgwMTUwNDEsImV4cCI6MjExMzU5MTA0MX0.O7NYb6YL8vOS7vPthnd0v0y8Fnu29zbnDn5i4JHvGX4",$=id=>document.getElementById(id);let token=sessionStorage.getItem("gsAnalyticsAccess"),data,requestVersion=0;
const status=t=>$("status").textContent=t;
const redirect=location.origin+"/analytics/";
const b64=a=>btoa(String.fromCharCode(...a)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
async function signin(){const verifier=b64(crypto.getRandomValues(new Uint8Array(48)));sessionStorage.setItem("gsAnalyticsVerifier",verifier);const challenge=b64(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(verifier))));location.href=base+"/auth/v1/authorize?"+new URLSearchParams({provider:"google",redirect_to:redirect,code_challenge:challenge,code_challenge_method:"s256"});}
async function session(){const code=new URLSearchParams(location.search).get("code");if(!code)return;const verifier=sessionStorage.getItem("gsAnalyticsVerifier");sessionStorage.removeItem("gsAnalyticsVerifier");history.replaceState({}, "",redirect);if(!verifier)throw Error("Sign-in session expired; please try again.");const r=await fetch(base+"/auth/v1/token?grant_type=pkce",{method:"POST",headers:{apikey:key,"Content-Type":"application/json"},body:JSON.stringify({auth_code:code,code_verifier:verifier})});if(!r.ok)throw Error("Google sign-in could not be completed.");const j=await r.json();token=j.access_token;sessionStorage.setItem("gsAnalyticsAccess",token);}
function name(s){return String(s??"unknown").replace(/^career:/,"").replace(/-/g," ").replace(/\b\w/g,c=>c.toUpperCase())}
const sum=(rows,k)=>rows.reduce((n,r)=>n+Number(r[k]||0),0);
function bars(id,rows,field){const root=$(id);root.replaceChildren();const max=Math.max(1,...rows.map(r=>r.views));for(const r of rows.slice(0,15)){const item=document.createElement("div"),label=document.createElement("div"),a=document.createElement("span"),b=document.createElement("b"),track=document.createElement("div"),fill=document.createElement("div");label.className="barlabel";a.textContent=name(r[field]);b.textContent=r.views;label.append(a,b);track.className="track";fill.className="fill";fill.style.width=(100*r.views/max)+"%";track.append(fill);item.append(label,track);root.append(item)}if(!rows.length)root.textContent="No traffic recorded yet.";}
function draw(rows,uni){const c=$("chart"),w=c.clientWidth,h=c.clientHeight,dpr=devicePixelRatio||1;c.width=w*dpr;c.height=h*dpr;const x=c.getContext("2d");x.scale(dpr,dpr);const left=45,right=w-15,top=15,bottom=h-42;const max=Math.max(4,...rows.map(r=>r.page_views),...uni.values());const upper=Math.ceil(max/4)*4;const xp=i=>left+(right-left)*(rows.length===1?.5:i/Math.max(1,rows.length-1)),yp=v=>bottom-(bottom-top)*v/upper;x.font="11px system-ui";x.fillStyle="#94a7bf";x.strokeStyle="#26354a";for(let i=0;i<=4;i++){const v=upper*i/4,y=yp(v);x.beginPath();x.moveTo(left,y);x.lineTo(right,y);x.stroke();x.fillText(v,8,y+4)}for(let i=0;i<rows.length;i+=Math.max(1,Math.ceil(rows.length/7))){x.fillText(rows[i].day.slice(5),xp(i)-15,bottom+20)}for(const [color,values] of [["#76a9ff",rows.map(r=>r.page_views)],["#43e4bd",rows.map(r=>uni.get(r.day)??null)]]){x.strokeStyle=color;x.fillStyle=color;x.lineWidth=2.5;x.beginPath();let started=false;values.forEach((v,i)=>{if(v===null){started=false;return}if(started)x.lineTo(xp(i),yp(v));else{x.moveTo(xp(i),yp(v));started=true}});x.stroke();values.forEach((v,i)=>{if(v===null)return;x.beginPath();x.arc(xp(i),yp(v),3,0,2*Math.PI);x.fill()})}}
function renderMeasurement(){
 const rows=data.measurement??[],dims=data.dimensions??[],valid=rows.length>0;
 for(const [id,key] of [["measuredBrowsers","browsers"],["sessions","sessions"],["bots","bot_hits"]])$(id).textContent=valid?sum(rows,key):"—";
 const n=sum(rows,"sessions");$("duration").textContent=n?Math.round(sum(rows,"session_seconds")/n)+" s":"—";
 $("measurecoverage").textContent=valid?"Enhanced instrumentation: "+sum(rows,"views")+" eligible page loads in range; earlier or legacy events are not included.":"No enhanced measurements in this period.";
 for(const [id,kind] of [["devices","device"],["browsers","browser"],["systems","os"]])bars(id,dims.filter(x=>x.kind===kind),"value");
}
function renderNetwork(){
 const rows=data.ipMeasurement??[],geo=data.geography??[],seen=rows.length>0;
 $("ips").textContent=seen?sum(rows,"ips"):"—";$("ipBrowsers").textContent=seen?sum(rows,"combined"):"—";
 $("ipcoverage").textContent=seen?sum(rows,"hits")+" eligible network measurements in the selected range. Totals sum daily estimates; no cross-day deduplication.":"No verified network measurements in this period (not zero).";
 for(const [id,kind] of [["countries","country"],["regions","region"],["cities","city"]])bars(id,geo.filter(x=>x.kind===kind),"value");
 const m=new Map((data.measurement??[]).map(r=>[r.day,r])),i=new Map(rows.map(r=>[r.day,r]));
 $("advancedDaily").replaceChildren();
 for(const r of [...(data.daily??[])].reverse()){const tr=document.createElement("tr"),a=m.get(r.day),b=i.get(r.day);for(const v of [r.day,a?.views,a?.browsers,a?.sessions,b?.ips,b?.combined,b?.hits]){const td=document.createElement("td");td.textContent=v??"—";tr.append(td)}$("advancedDaily").append(tr)}
}
function render(){renderMeasurement();renderNetwork();const rows=data.daily??[],u=new Map((data.unique??[]).map(r=>[r.day,r.browsers]));for(const r of rows)if(r.day>=data.uniqueAvailableSince&&!u.has(r.day))u.set(r.day,0);$("views").textContent=sum(rows,"page_views");$("unique").textContent=u.size?[...u.values()].reduce((a,b)=>a+Number(b),0):"—";$("search").textContent=sum(rows,"search_views");$("top").textContent=data.pages?.length?name(data.pages[0].page):"—";$("topdetail").textContent=data.pages?.length?data.pages[0].views+" views":"";$("asof").textContent="Updated "+new Date(data.generatedAt).toLocaleString("en-IN",{timeZone:"Asia/Kolkata"})+" IST";$("coverage").textContent="Unique counts begin "+data.uniqueAvailableSince+". Earlier views cannot be deduplicated. Totals sum daily unique browsers; they do not represent distinct people over multiple days.";bars("sources",data.sources??[],"source");bars("languages",data.languages??[],"language");bars("pages",data.pages??[],"page");$("daily").replaceChildren();for(const r of [...rows].reverse()){const tr=document.createElement("tr");for(const v of [r.day,r.page_views,u.get(r.day)??"—",r.search_views,r.whatsapp_views,r.qr_views]){const td=document.createElement("td");td.textContent=v??0;tr.append(td)}$("daily").append(tr)}draw(rows,u);}
function clearReport(){
 requestVersion++;
 sessionStorage.removeItem("gsAnalyticsAccess");
 sessionStorage.removeItem("gsAnalyticsVerifier");
 token=null;data=null;
 $("dashboard").hidden=true;$("login").hidden=false;
 for(const id of ["views","unique","search","top","measuredBrowsers","sessions","duration","bots","ips","ipBrowsers"])$(id).textContent="—";
 for(const id of ["topdetail","asof","coverage","measurecoverage","ipcoverage"])$(id).textContent="";
 for(const id of ["sources","languages","pages","daily","devices","browsers","systems","countries","regions","cities","advancedDaily"])$(id).replaceChildren();
 const chart=$("chart");chart.width=chart.width;
}
async function load(){
 if(!token)return;
 const version=++requestVersion,requestToken=token,days=Number($("range").value);
 const active=()=>version===requestVersion&&token===requestToken;
 status("Loading traffic…");
 try{
  const r=await fetch(base+"/functions/v1/gyansetu-traffic-owner-report-v4",{method:"POST",headers:{apikey:key,Authorization:"Bearer "+requestToken,"Content-Type":"application/json"},body:JSON.stringify({days})});
  if(!active())return;
  if(!r.ok){
   if(r.status===401||r.status===403){clearReport();status("Sign in with the authorized GyanSetu Google account.");return;}
   throw Error("Traffic report is temporarily unavailable.");
  }
  const report=await r.json();if(!active())return;
  const day=new Date(Date.now()+19800000).toISOString().slice(0,10);
  const byDay=new Map((report.daily??[]).map(r=>[r.day,r]));
  report.daily=Array.from({length:days},(_,i)=>{const d=new Date(day+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-days+1+i);const k=d.toISOString().slice(0,10);return byDay.get(k)??{day:k,page_views:0,search_views:0,whatsapp_views:0,qr_views:0};});
  data=report;$("login").hidden=true;$("dashboard").hidden=false;render();status("");
 }catch(e){if(active())status(e.message);}
}
$("signin").onclick=()=>signin().catch(e=>status(e.message));$("refresh").onclick=load;$("range").onchange=load;$("logout").onclick=()=>{clearReport();status("");};$("csv").onclick=()=>{if(!data)return;const u=new Map((data.unique??[]).map(r=>[r.day,r.browsers]));const m=new Map((data.measurement??[]).map(r=>[r.day,r])),i=new Map((data.ipMeasurement??[]).map(r=>[r.day,r]));const csv=["date,page_views,unique_browsers,search,whatsapp,qr,server_browsers,sessions,observed_seconds,ip_uniques,ip_browser_uniques,ip_measurement_hits",...(data.daily??[]).map(r=>[r.day,r.page_views,u.get(r.day)??(r.day>=data.uniqueAvailableSince?0:""),r.search_views,r.whatsapp_views,r.qr_views,m.get(r.day)?.browsers,m.get(r.day)?.sessions,m.get(r.day)?.session_seconds,i.get(r.day)?.ips,i.get(r.day)?.combined,i.get(r.day)?.hits].join(","))].join("\n");const url=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));const a=document.createElement("a");a.href=url;a.download="gyansetu-traffic.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};window.addEventListener("resize",()=>{if(data)render()});session().then(load).catch(e=>status(e.message));