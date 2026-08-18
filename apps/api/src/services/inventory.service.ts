import mongoose from 'mongoose';
import { MaterialTransaction } from '../models/Inventory.js';
import { nextCode } from './numbering.service.js';
const sign:Record<string,number>={Opening:1,Receive:1,Return:1,TransferIn:1,Issue:-1,Waste:-1,TransferOut:-1,Adjustment:1};
export async function stockBalance(warehouseId:string,materialId:string){
  const rows=await MaterialTransaction.aggregate([{$match:{warehouseId:new mongoose.Types.ObjectId(warehouseId),materialId:new mongoose.Types.ObjectId(materialId)}},{$group:{_id:null,balance:{$sum:{$switch:{branches:Object.entries(sign).map(([type,mul])=>({case:{$eq:['$type',type]},then:{$multiply:['$quantity',mul]}})),default:0}}}}}]);
  return rows[0]?.balance??0;
}
export async function postStockTransaction(input:any,userId:string){
  if(['Issue','Waste','TransferOut'].includes(input.type)){
    const balance=await stockBalance(input.warehouseId,input.materialId); if(balance<Number(input.quantity)) throw new Error(`Insufficient stock. Available ${balance}`);
  }
  return MaterialTransaction.create({...input,transactionCode:await nextCode('transaction'),createdBy:userId,date:input.date??new Date()});
}
