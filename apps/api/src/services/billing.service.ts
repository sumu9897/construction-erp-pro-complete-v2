import {calculateBillTotals,runningBillLine} from '@erp/shared';
import {BoqItem} from '../models/BoqItem.js';
import {Advance} from '../models/Finance.js';
import {Bill} from '../models/Bill.js';
import {Project} from '../models/Project.js';
import {nextCode} from './numbering.service.js';

export async function buildRunningBillData(input:any,excludeBillId?:string){
  const project=await Project.findOne({_id:input.projectId,isDeleted:false});if(!project)throw new Error('Project not found');
  const lines=[] as any[];
  for(const raw of input.items){
    const boq=await BoqItem.findOne({_id:raw.boqItemId,projectId:project._id,isDeleted:false});if(!boq)throw new Error('BOQ item not found');
    const q:any={projectId:project._id,isDeleted:false,status:{$in:['Approved','Partially Paid','Paid']},'items.boqItemId':boq._id};if(excludeBillId)q._id={$ne:excludeBillId};
    const lastBill=await Bill.findOne(q).sort({billDate:-1,createdAt:-1}).lean();const previousLine=lastBill?.items?.find((x:any)=>String(x.boqItemId)===String(boq._id));const previousQuantity=Number(previousLine?.totalQuantity??0);
    const calc=runningBillLine({boqQuantity:boq.quantity,approvedVariationQuantity:boq.approvedVariationQuantity,previousQuantity,currentQuantity:Number(raw.currentQuantity??0),rate:boq.rate});
    lines.push({boqItemId:boq._id,description:boq.description,unit:boq.unit,boqQuantity:boq.quantity,rate:boq.rate,previousQuantity,...calc});
  }
  const subtotal=lines.reduce((sum,l)=>sum+l.currentAmount,0);const requestedAdvanceRecovery=Number(input.advanceRecovery??0);
  if(requestedAdvanceRecovery>0){const advance=await Advance.findOne({projectId:project._id,status:'Active'}).sort({date:1});if(!advance||requestedAdvanceRecovery>advance.remainingAmount)throw new Error('Advance recovery exceeds remaining advance');}
  const totals=calculateBillTotals({subtotal,vat:Number(input.vat??0),tax:Number(input.tax??0),advanceRecovery:requestedAdvanceRecovery,retention:Number(input.retention??0),discount:Number(input.discount??0),otherDeduction:Number(input.otherDeduction??0)});if(totals.netPayable<0)throw new Error('Bill deductions cannot exceed gross payable');
  return {project,lines,subtotal,requestedAdvanceRecovery,totals};
}

export async function createRunningBill(input:any){
  const built=await buildRunningBillData(input);
  return Bill.create({invoiceNumber:await nextCode('bill'),projectId:built.project._id,clientId:built.project.clientId,billType:input.billType??'RA Bill',billDate:input.billDate??new Date(),dueDate:input.dueDate,items:built.lines,subtotal:built.subtotal,vat:Number(input.vat??0),tax:Number(input.tax??0),advanceRecovery:built.requestedAdvanceRecovery,retention:Number(input.retention??0),discount:Number(input.discount??0),otherDeduction:Number(input.otherDeduction??0),netPayable:built.totals.netPayable,status:'Draft'});
}
