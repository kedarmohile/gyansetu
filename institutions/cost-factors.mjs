// All input rates are supplied by the household or a dated written quote.
// Never invent a missing rate, and keep living choices and actual semester fees separate.
export const FACTOR_KEYS=['tuitionPerTerm','terms','rentMonthly','rentMonths','foodDaily','foodDays','roundTripFare','attendanceDays','passMonthly','passMonths','homeFare','homeTrips'];
export function costFactors(input,travelMode){
 if(!['daily','pass'].includes(travelMode))throw new RangeError('travelMode');
 const get=(key,max,integer=false)=>{
   const raw=input[key];if(raw===undefined||raw===null||String(raw).trim()==='')throw new RangeError(key);
   const n=Number(raw);if(!Number.isFinite(n)||n<0||n>max||(integer&&!Number.isInteger(n)))throw new RangeError(key);return n;
 };
 const tuition=get('tuitionPerTerm',10000000)*get('terms',12,true);
 const housing=get('rentMonthly',1000000)*get('rentMonths',12,true);
 const mealsAnnual=get('foodDaily',10000)*get('foodDays',366,true);
 const localTravelAnnual=travelMode==='daily'?get('roundTripFare',10000)*get('attendanceDays',366,true):get('passMonthly',100000)*get('passMonths',12,true);
 const homeTrips=get('homeFare',100000)*get('homeTrips',366,true);
 return {tuition,housing,mealsAnnual,localTravelAnnual,homeTrips};
}
export function factorsToEstimate(factors,months){
 if(!Number.isInteger(months)||months<1||months>12)throw new RangeError('months');
 // fee-estimator consumes annual housing and monthly food/travel; preserve the exact annual totals.
 return {fee:factors.tuition,housing:factors.housing,meals:factors.mealsAnnual/months,transport:factors.localTravelAnnual/months,homeTrips:factors.homeTrips};
}
export const COST_SOURCES=[
 ['Maharashtra — FRA','https://mahafra.org/feesInformation'],
 ['Karnataka — KEA','https://cetonline.karnataka.gov.in/kea/'],
 ['Karnataka — COMEDK','https://comedk.org/'],
 ['Goa — DTE 2026–27','https://dte.goa.gov.in/degree-prospectus-2026-27'],
 ['Goa — higher education admissions','https://dhe.goa.gov.in/resource/getPage/ugadmissions'],
 ['Maharashtra — MSRTC travel concessions','https://msrtc.innowave.co.in/GeneralPages/CitizensCharter7_TravelTicFac.aspx'],
 ['Karnataka — KSRTC passes','https://www.ksrtc.in/passes_and_concession'],
 ['Goa — Kadamba passes','https://ktclgoa.com/concessional-pass-system/'],
 ['National Scholarship Portal','https://scholarships.gov.in/Students'],
 ['Karnataka — SSP','https://ssp.postmatric.karnataka.gov.in/'],
 ['Goa — Bursary','https://bursary.dhe.goa.gov.in/about']
];
