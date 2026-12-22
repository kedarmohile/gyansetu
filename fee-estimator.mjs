// INR planning estimates only. No data is sent or stored.
export const PRESETS={
  custom:{fee:15000,years:3},
  polytechnic:{fee:8490,years:3},
  engineering:{fee:25221,years:4}
};
export const LIVING={
  home:{housing:0,utilities:0,meals:1200,transport:1200,homeTrips:0,deposit:0},
  hostel:{housing:5500,utilities:0,meals:3000,transport:300,homeTrips:3000,deposit:0},
  rental:{housing:36000,utilities:500,meals:3200,transport:500,homeTrips:3000,deposit:6000}
};
export const DEFAULTS={...PRESETS.custom,...LIVING.home,months:10,exam:2000,books:3000,equipment:2000,data:300,personal:500,health:1500,application:1000,device:0,other:0,buffer:10,inflation:5,award:0};
const check=(v,lo,hi,key)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<lo||v>hi)throw new RangeError(key);return v};
export function estimate(input){
 const v={...DEFAULTS,...input};
 check(v.years,1,10,'years');check(v.months,1,12,'months');if(!Number.isInteger(v.years)||!Number.isInteger(v.months))throw new RangeError('duration');
 for(const k of ['fee','housing','utilities','meals','transport','homeTrips','deposit','exam','books','equipment','data','personal','health','application','device','other','award'])check(v[k],0,10000000,k);
 check(v.inflation,0,25,'inflation');check(v.buffer,0,50,'buffer');
 const rows={fee:v.fee,exam:v.exam,books:v.books,equipment:v.equipment,housing:v.housing,utilities:v.utilities*v.months,meals:v.meals*v.months,transport:v.transport*v.months,homeTrips:v.homeTrips,data:v.data*v.months,personal:v.personal*v.months,health:v.health,other:v.other};
 const annual=Object.values(rows).reduce((a,b)=>a+b,0), once=v.application+v.device;
 const years=Array.from({length:v.years},(_,i)=>{
  const base=Math.round(annual*(1+v.inflation/100)**i)+(i===0?once:0);
  const reserve=Math.ceil(base*v.buffer/100), gross=base+reserve;
  // Only confirmed first-year aid is deducted; no promised renewals.
  const award=i===0?Math.min(v.award,gross):0;
  const net=gross-award,deposit=i===0?v.deposit:0;
  return {year:i+1,base,reserve,gross,award,net,deposit,cashBeforeAid:gross+deposit,cashAfterAid:net+deposit};
 });
 const first=years[0],total=years.reduce((a,y)=>a+y.net,0),gross=years.reduce((a,y)=>a+y.gross,0);
 return {rows,once,years,first,total,gross,firstCash:first.cashBeforeAid,courseCash:gross+v.deposit,firstNetCash:first.cashAfterAid,courseCashAfterAid:total+v.deposit,deposit:v.deposit};
}
