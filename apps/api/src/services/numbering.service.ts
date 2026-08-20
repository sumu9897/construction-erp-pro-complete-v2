import { Counter } from '../models/Counter.js';import {Organization} from '../models/Organization.js';
const defaults: Record<string,string>={client:'CLI',project:'PRJ',contract:'CON',invoice:'INV',bill:'RB',payment:'PAY',expense:'EXP',purchase:'PUR',measurement:'MB',workUpdate:'WU',advance:'ADV',retention:'RET',warehouse:'WH',material:'MAT',transaction:'MT',changeOrder:'CO',supplier:'SUP',subcontractor:'SUB',employee:'EMP',labor:'LAB',document:'DOC',workOrder:'WO',subcontractorBill:'SB'};
export async function nextCode(type:string,date=new Date()){
  const year=date.getFullYear();const yearly=!['client','warehouse','material','supplier','subcontractor','employee'].includes(type);const key=yearly?`${type}:${year}`:type;
  const [counter,org]=await Promise.all([Counter.findByIdAndUpdate(key,{$inc:{seq:1}},{new:true,upsert:true}),Organization.findOne().select('numbering').lean()]);
  const config=(org?.numbering as any)?.[type]??{};const prefix=String(config.prefix??defaults[type]??type.toUpperCase());const padding=Math.min(8,Math.max(2,Number(config.padding??4)));
  return yearly?`${prefix}-${year}-${String(counter.seq).padStart(padding,'0')}`:`${prefix}-${String(counter.seq).padStart(padding,'0')}`;
}
