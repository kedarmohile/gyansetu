// GyanSetu anonymous aggregate page counter (no cookies, persistent IDs or fingerprinting).
const PATHS = new Map([["/","home"],["/index.html","home"],["/guide.html","guidance"],["/fees.html","fees"],["/opportunities.html","opportunities"],["/international.html","international"],["/journeys/","journeys"],["/journeys/index.html","journeys"],["/institutions/explore.html","institutions-programmes"],["/institutions/directory.html","institutions-directory"]]);
const CAREERS=new Set(["science","commerce","arts","after10","after12","fyjc-admission","polytechnic","doctor","pilot","engineer","collector-professor","collector","professor","nurse","law","ca","scientist","architecture-design","veterinary","jee","neet","mhtcet","cuet","upsc","mpsc","ssc","defence","bank","railway","police","college","scholarship","abroad","funding","bsc-agri","soil","agritech","farming","dairy","business","startup","export","food","machinery","iti","jobs","resume","interview","english","genai","digital","adult","teacher","parent","career-change","hotel","tourism","adventure-career","merchant-navy","chef","events","cabin-crew","business-setup","tech-startup","iit","iim","phd","net","military","computer-science","civil-engineering","mechanical-engineering","electronics-engineering","ai-data-science"]);
const SITE_HOSTS=new Set(["gyansetuindia.org","www.gyansetuindia.org","kedarmohile.github.io"]);
const LANGS=new Set(["en","mr","hi"]);
const ENDPOINT="https://eojcvuizhvqlnoksjuur.supabase.co/functions/v1/gyansetu-traffic-v2";
const ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVvamN2dWl6aHZxbG5va3NqdXVyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgwMTUwNDEsImV4cCI6MjExMzU5MTA0MX0.O7NYb6YL8vOS7vPthnd0v0y8Fnu29zbnDn5i4JHvGX4"; // Public anon JWT; no service credentials.
export const OPT_OUT="gsAggregateTrafficDisabled";
export function buildEvent(href,referrer,documentLang){
  const url=new URL(href);
  if(!SITE_HOSTS.has(url.hostname))return null;
  let path=url.pathname;
  if(url.hostname==="kedarmohile.github.io"){
    if(!path.startsWith("/gyansetu/"))return null;
    path=path.slice("/gyansetu".length);
  }
  let page=PATHS.get(path);
  if(!page)return null;
  const pathKey=url.searchParams.get("path")||"";
  let career=pathKey.startsWith("profile-")?pathKey.slice(8):pathKey;
  if(!CAREERS.has(career)&&pathKey.startsWith("content-"))career=[...CAREERS].sort((a,b)=>b.length-a.length).find(id=>pathKey.startsWith("content-"+id+"-"))||"";
  if(page==="journeys"&&CAREERS.has(career))page="career:"+career;
  const candidate=url.searchParams.get("lang")||documentLang;
  const language=LANGS.has(candidate)?candidate:"unknown";
  let source="direct-or-unknown";
  const campaign=url.searchParams.get("utm_source");
  if(url.searchParams.get("analytics_test")==="1")source="verification";
  else if(campaign==="qr")source="qr";
  else if(campaign==="whatsapp")source="whatsapp";
  else if(referrer){
    try{
      const h=new URL(referrer).hostname.toLowerCase();
      if(SITE_HOSTS.has(h))source="internal";
      else if(h==="wa.me"||h==="whatsapp.com"||h.endsWith(".whatsapp.com"))source="whatsapp";
      else if(/^(www\.)?google\.[a-z.]{2,8}$/.test(h)||["www.bing.com","bing.com","duckduckgo.com","search.yahoo.com"].includes(h))source="search";
      else source="other-referral";
    }catch{}
  }
  return {page,language,source};
}
export async function report({href,referrer,documentLang,storage,nav,fetcher,enhanced=false,ipRelay=false}){
  try{
    if(nav.globalPrivacyControl===true||nav.doNotTrack==="1"||nav.doNotTrack==="yes"||storage.getItem(OPT_OUT)==="1")return false;
    const v=buildEvent(href,referrer,documentLang);
    if(!v||(nav.webdriver&&v.source!=="verification"))return false;
    const day=new Date(Date.now()+19800000).toISOString().slice(0,10);
    const marker=v.source==="verification"?"gsTrafficTestDay":"gsTrafficBrowserDay";
    const send=async()=>{
      let unique=false;
      try{if(storage.getItem(marker)!==day&&typeof storage.setItem==="function"){storage.setItem(marker,day);unique=true;}}catch{}
      try{
        let browserDay=null;
        if(enhanced)try{
          const key=v.source==="verification"?"gsTrafficTestDailyToken":"gsTrafficDailyToken";
          const cached=storage.getItem(key);
          if(cached?.startsWith(day+":")&&/^[0-9a-f]{32}$/.test(cached.slice(11)))browserDay=cached.slice(11);
          else {
            const bytes=crypto.getRandomValues(new Uint8Array(16));
            browserDay=Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("");
            storage.setItem(key,day+":"+browserDay);
          }
        }catch{browserDay=null;}
        const response=await fetcher(enhanced?ENDPOINT.replace("traffic-v2","traffic-v3"):ENDPOINT,{method:"POST",headers:{"Content-Type":"application/json","apikey":ANON_KEY,"Authorization":"Bearer "+ANON_KEY},body:JSON.stringify({...v,unique,...(enhanced?{browserDay}:{})}),keepalive:true,credentials:"omit",referrerPolicy:"no-referrer",cache:"no-store"});
        if(response?.ok===false)throw Error("not accepted");
        if(ipRelay){
          // No page, search query, browser token or account ID goes to the IP relay.
          try{void fetcher("https://gyansetu-audience-relay.vercel.app/api/measure",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({verification:v.source==="verification"}),keepalive:true,credentials:"omit",referrerPolicy:"no-referrer",cache:"no-store"}).catch(()=>{});}catch{}
        }
        return true;
      }catch{if(unique)try{if(storage.getItem(marker)===day)storage.removeItem(marker)}catch{}return false;}
    };
    return nav.locks?.request?await nav.locks.request(marker,send):await send();
  }catch{return false;}
}
if(typeof window!=="undefined"){
  let sent=false;
  const send=()=>{
    if(sent||document.visibilityState!=="visible")return;
    sent=true;
    document.removeEventListener("visibilitychange",send);
    try{void report({href:location.href,referrer:document.referrer,documentLang:document.documentElement.lang,storage:localStorage,nav:navigator,fetcher:window.fetch.bind(window),enhanced:true,ipRelay:true});}catch{}
  };
  if(document.visibilityState==="visible")send();
  else document.addEventListener("visibilitychange",send);
}
