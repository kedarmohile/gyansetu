export const MIN_PUBLIC_GROUP = 20;
export function band(n) {
  if (!Number.isSafeInteger(n) || n < MIN_PUBLIC_GROUP) return null;
  if (n < 50) return "20–49";
  if (n < 100) return "50–99";
  if (n < 250) return "100–249";
  if (n < 500) return "250–499";
  if (n < 1000) return "500–999";
  return "1000+";
}
// Publication is monthly, aggregate only; never include raw ticket data.
export function summarizeImpact(total, resolved, period) {
  if (!Number.isSafeInteger(total) || !Number.isSafeInteger(resolved) || resolved < 0 || resolved > total || !/^\d{4}-(0[1-9]|1[0-2])$/.test(period)) throw Error("Invalid aggregate");
  return {period, state: total < MIN_PUBLIC_GROUP ? "collecting" : "reported", requests:band(total), resolved:resolved >= MIN_PUBLIC_GROUP && total-resolved >= MIN_PUBLIC_GROUP ? band(resolved) : null};
}
export function validSnapshot(s) {
  if (!s || Object.keys(s).sort().join(",") !== "period,requests,resolved,state" || !/^\d{4}-(0[1-9]|1[0-2])$/.test(s.period)) return false;
  const bands=["20–49","50–99","100–249","250–499","500–999","1000+"];
  return s.state==="collecting" ? s.requests===null && s.resolved===null : s.state==="reported" && bands.includes(s.requests) && (s.resolved===null || bands.includes(s.resolved));
}
