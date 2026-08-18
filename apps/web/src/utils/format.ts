export const money=(value:number=0)=>new Intl.NumberFormat('en-BD',{style:'currency',currency:'BDT',maximumFractionDigits:0}).format(value);
export const compactMoney=(value:number=0)=>new Intl.NumberFormat('en-BD',{notation:'compact',maximumFractionDigits:1}).format(value);
export const pct=(value:number=0)=>`${Math.round(value*10)/10}%`;
export const shortDate=(value?:string|Date)=>value?new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'short',year:'numeric'}).format(new Date(value)):'—';
