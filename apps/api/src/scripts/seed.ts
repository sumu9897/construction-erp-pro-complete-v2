import mongoose from 'mongoose';import bcrypt from 'bcryptjs';import {connectDatabase} from '../config/database.js';import {Organization} from '../models/Organization.js';import {User} from '../models/User.js';import {Client} from '../models/Client.js';import {Project} from '../models/Project.js';import {Contract} from '../models/Contract.js';import {Activity} from '../models/Activity.js';import {ActivityTemplate} from '../models/ActivityTemplate.js';import {BoqItem} from '../models/BoqItem.js';import {WorkUpdate} from '../models/WorkUpdate.js';import {Expense} from '../models/Expense.js';import {Payment} from '../models/Payment.js';import {FloorCasting} from '../models/FloorCasting.js';import {Material,MaterialTransaction,Warehouse} from '../models/Inventory.js';import {Bill} from '../models/Bill.js';import {Advance,Retention} from '../models/Finance.js';import {Counter} from '../models/Counter.js';import {nextCode} from '../services/numbering.service.js';import {createRunningBill} from '../services/billing.service.js';import {boqAmount} from '@erp/shared';
const day=86_400_000;const floorNames=['Ground Floor','1st Floor','2nd Floor','3rd Floor','4th Floor','5th Floor'];const base=new Date('2026-08-18T00:00:00+06:00');const d=(offset:number)=>new Date(base.getTime()+offset*day);
const templates=[['কাজ শুরু / Work Start','General','day',1],['Site Preparation','Civil','LS',3],['মাটি ভরাট / Soil Filling','Civil','CFT',5],['Excavation','Civil','CFT',6],['Foundation','Structural','CFT',10],['Ground Floor Column','Structural','CFT',7],['Ground Floor Beam','Structural','CFT',6],['Ground Floor Slab Casting','Structural','SFT',3],['1st Floor Column','Structural','CFT',7],['1st Floor Beam','Structural','CFT',6],['1st Floor Slab Casting','Structural','SFT',3],['Brick Wall','Civil','SFT',14],['Plaster','Finishing','SFT',12],['Electrical','Electrical','Point',18],['Plumbing','Plumbing','Point',18],['Tiles','Finishing','SFT',12],['Painting','Finishing','SFT',16],['Final Finishing','Finishing','LS',7],['All Work Complete','General','LS',1]] as const;
const boqSeed=[['CIV-001','Earth excavation and disposal','Civil','CFT',12000,28],['STR-001','RCC structural work','Structural','CFT',8500,430],['MAS-001','Brick masonry work','Civil','SFT',28000,95],['FIN-001','Internal plaster work','Finishing','SFT',36000,42],['ELE-001','Electrical points and wiring','Electrical','Point',620,1450]] as const;
async function resetSeedDatabase() {
  const db = mongoose.connection.db;

  if (!db) {
    throw new Error('MongoDB connection is not available.');
  }

  const databaseName = db.databaseName;

  console.log(`Connected MongoDB database: ${databaseName}`);

  const protectedDatabases = new Set([
    'admin',
    'local',
    'config',
    'test',
  ]);

  if (protectedDatabases.has(databaseName.toLowerCase())) {
    throw new Error(
      `Refusing to seed protected/default database "${databaseName}".`
    );
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('Seed reset is disabled in production.');
  }

  if (process.env.ALLOW_SEED_RESET !== 'true') {
    throw new Error(
      'Set ALLOW_SEED_RESET=true in apps/api/.env'
    );
  }

  const collections = await db.collections();

  for (const collection of collections) {
    if (!collection.collectionName.startsWith('system.')) {
      await collection.deleteMany({});
    }
  }

  console.log('Existing ERP data cleared safely.');
}

async function main(){await connectDatabase();await resetSeedDatabase();
const org=await Organization.create({name:'ABC Construction Ltd.',code:'ABC',address:'Dhaka, Bangladesh',phone:'+880 1700 000000',email:'info@abcconstruction.com',currency:'BDT',timezone:'Asia/Dhaka',retentionDefault:5,advanceDefault:10});
const passwordHash=await bcrypt.hash('Admin@12345',12);const admin=await User.create({name:'System Administrator',email:'admin@abcconstruction.com',passwordHash,role:'Super Admin',allProjects:true});
const pm=await User.create({name:'Karim Hasan',email:'pm@abcconstruction.com',passwordHash,role:'Viewer',allProjects:false});
const engineer=await User.create({name:'Rahim Ahmed',email:'engineer@abcconstruction.com',passwordHash,role:'Viewer',allProjects:false});
const accountant=await User.create({name:'Nusrat Jahan',email:'accounts@abcconstruction.com',passwordHash,role:'Accountant',allProjects:true});
await ActivityTemplate.insertMany(templates.map(([name,category,unit,duration],i)=>({name,category,defaultUnit:unit,defaultDurationDays:duration,sequence:i+1})));
const materialDocs=await Material.insertMany([{materialCode:'MAT-0001',name:'Cement',category:'Structural',unit:'Bag',reorderLevel:200},{materialCode:'MAT-0002',name:'MS Rod',category:'Structural',unit:'Kg',reorderLevel:3000},{materialCode:'MAT-0003',name:'Sand',category:'Civil',unit:'CFT',reorderLevel:800},{materialCode:'MAT-0004',name:'Stone Chips',category:'Structural',unit:'CFT',reorderLevel:800},{materialCode:'MAT-0005',name:'Brick',category:'Civil',unit:'Pcs',reorderLevel:5000}]);
const central=await Warehouse.create({warehouseCode:'WH-0001',name:'Central Warehouse',type:'Central',location:'Dhaka'});
const clients=[] as any[];for(let i=1;i<=25;i++){const corporate=i<=15;clients.push(await Client.create({clientCode:`CLI-${String(i).padStart(4,'0')}`,clientType:corporate?(i%3===0?'Developer':'Corporate'):'Individual',companyName:corporate?`${['ABC','Eden','Metro','Green','Prime'][i%5]} ${i} Developers Ltd.`:`Individual Client ${i-15}`,contactPerson:`Contact Person ${i}`,phone:`+88017${String(10000000+i).slice(-8)}`,email:`client${i}@example.com`,city:i%4===0?'Chattogram':'Dhaka',country:'Bangladesh',status:'Active'}));}
const projects=[] as any[];
for(let i=1;i<=100;i++){
 const client=clients[(i-1)%clients.length];const projectCode=`PRJ-2026-${String(i).padStart(4,'0')}`;const special=i===1;const start=d(-30-(i%90));const plannedEnd=d(180+(i%180));const progress=special?62:Math.min(96,(i*7)%92);const planned=special?70:Math.min(100,progress+(i%4===0?12:-3));const status=progress===0?'Not Started':progress>=100?'Completed':progress<planned?'Delayed':'Running';
 const project=await Project.create({projectCode,clientId:client._id,projectName:special?'10-Storey Residential Building':`${4+(i%17)}-Storey ${i%3===0?'Commercial':'Residential'} Project ${i}`,projectType:i%3===0?'Commercial':'Residential',location:i%5===0?'Chattogram':i%7===0?'Gazipur':'Dhaka',address:`Construction Site ${i}, Bangladesh`,projectManager:pm._id,siteEngineer:engineer._id,accountant:accountant._id,startDate:start,plannedEndDate:plannedEnd,contractValue:25_000_000+i*375_000,originalBudget:19_000_000+i*300_000,revisedBudget:19_500_000+i*310_000,status,priority:i%9===0?'High':'Medium',progressPercentage:progress,plannedProgress:planned,description:special?'Flagship residential building with detailed floor-wise construction tracking.':'Seeded construction project for ERP scale testing.'});projects.push(project);
 await Contract.create({contractCode:`CON-2026-${String(i).padStart(4,'0')}`,projectId:project._id,clientId:client._id,title:'Main Construction Contract',contractValue:project.contractValue,startDate:start,endDate:plannedEnd,advancePercentage:10,retentionPercentage:5,status:'Active'});
 const boqDocs=[] as any[];for(const [code,desc,category,unit,qty,rate] of boqSeed){const multiplier=1+(i%6)*0.04;const quantity=Math.round(qty*multiplier);const item=await BoqItem.create({projectId:project._id,itemCode:code,description:desc,category,unit,quantity,rate,amount:boqAmount(quantity,rate),completedQuantity:Math.round(quantity*progress/100),remainingQuantity:Math.round(quantity*(100-progress)/100),approvedVariationQuantity:0});boqDocs.push(item)}
 const activitySource=special?templates:templates.slice(0,10);let cursor=start.getTime();const acts=[] as any[];for(let a=0;a<activitySource.length;a++){const [name,category,unit,duration]=activitySource[a];const ps=new Date(cursor);const pe=new Date(cursor+duration*day);cursor=pe.getTime();const aProgress=Math.max(0,Math.min(100,progress*1.45-a*8));const aStatus=aProgress>=100?'Completed':aProgress>0?(a%7===0?'Delayed':'In Progress'):'Not Started';const act=await Activity.create({activityCode:`ACT-${String(i).padStart(4,'0')}-${String(a+1).padStart(2,'0')}`,projectId:project._id,activityName:name,category,sequence:a+1,plannedStartDate:ps,plannedEndDate:pe,actualStartDate:aProgress>0?new Date(ps.getTime()+(a%4===0?2*day:0)):undefined,actualEndDate:aProgress>=100?new Date(pe.getTime()+(a%5===0?2*day:0)):undefined,status:aStatus,progressPercentage:aProgress,quantity:100,completedQuantity:aProgress,unit,responsiblePerson:engineer._id,dependency:a>0?[acts[a-1]._id]:[],createdBy:admin._id,updatedBy:pm._id});acts.push(act)}
 const workAct=acts.find(x=>x.status==='In Progress')||acts[0];await WorkUpdate.create({updateCode:`WU-2026-${String(i).padStart(4,'0')}`,projectId:project._id,activityId:workAct._id,date:d(-(i%15)),floor:floorNames[i%6],workDone:`${workAct.activityName} progress updated from site.`,quantityCompleted:Math.round(250+(i%8)*75),unit:workAct.unit||'SFT',progressPercentage:workAct.progressPercentage,workersCount:12+(i%15),engineer:'Rahim Ahmed',supervisor:`Supervisor ${i%5+1}`,weather:i%6===0?'Light Rain':'Clear',remarks:'Seeded approved daily work history.',status:'Approved',approvedBy:pm._id,approvedAt:d(-(i%15)),createdBy:engineer._id});
 await Expense.insertMany([{expenseCode:`EXP-2026-${String(i*2-1).padStart(4,'0')}`,projectId:project._id,category:'Material',amount:180000+i*2500,date:d(-(i%40)),paymentMethod:'Bank',description:'Structural material procurement',vendor:'Approved Supplier',createdBy:accountant._id,approvedBy:pm._id,status:'Approved'},{expenseCode:`EXP-2026-${String(i*2).padStart(4,'0')}`,projectId:project._id,category:'Labor',amount:85000+i*1200,date:d(-(i%30)),paymentMethod:'Cash',description:'Site labor wages',vendor:'Site Labor Team',createdBy:accountant._id,approvedBy:pm._id,status:'Approved'}]);
 const wh=await Warehouse.create({warehouseCode:`WH-${String(i+1).padStart(4,'0')}`,name:`${projectCode} Site Store`,type:'Project',projectId:project._id,location:project.location});const cement=materialDocs[0],rod=materialDocs[1];await MaterialTransaction.insertMany([{transactionCode:`MT-${i}-1`,materialId:cement._id,warehouseId:wh._id,projectId:project._id,type:'Receive',quantity:800+i*3,unitCost:540,date:d(-20),createdBy:admin._id},{transactionCode:`MT-${i}-2`,materialId:cement._id,warehouseId:wh._id,projectId:project._id,type:'Issue',quantity:300+i,unitCost:540,date:d(-10),createdBy:admin._id},{transactionCode:`MT-${i}-3`,materialId:rod._id,warehouseId:wh._id,projectId:project._id,type:'Receive',quantity:12000+i*20,unitCost:98,date:d(-20),createdBy:admin._id},{transactionCode:`MT-${i}-4`,materialId:rod._id,warehouseId:wh._id,projectId:project._id,type:'Issue',quantity:4500+i*8,unitCost:98,date:d(-9),createdBy:admin._id}]);
 const advanceAmount=Math.round(project.contractValue*0.10);const advance=await Advance.create({advanceCode:await nextCode('advance'),projectId:project._id,clientId:client._id,amount:advanceAmount,date:start,paymentMethod:'Bank',reference:`ADV-${projectCode}`,recoveryPercentage:10,recoveredAmount:0,remainingAmount:advanceAmount,status:'Active'});
 if(progress>5){const recovery=Math.min(Math.round(50000+i*500),advance.remainingAmount);const bill=await createRunningBill({projectId:project._id,billType:'RA Bill',billDate:d(-(i%25)),dueDate:d(15-(i%25)),items:boqDocs.slice(0,3).map((x:any)=>({boqItemId:x._id,currentQuantity:Math.max(1,Math.floor(x.quantity*Math.min(progress,35)/100))})),vat:0,tax:0,advanceRecovery:recovery,retention:Math.round(15000+i*90)});bill.status='Approved';bill.approvedBy=pm._id;bill.approvedAt=d(-(i%25));await bill.save();advance.recoveredAmount+=recovery;advance.remainingAmount-=recovery;if(advance.remainingAmount<=0)advance.status='Recovered';await advance.save();await Retention.create({retentionCode:await nextCode('retention'),projectId:project._id,billId:bill._id,percentage:bill.subtotal?bill.retention/bill.subtotal*100:0,amount:bill.retention,releasedAmount:0,remainingAmount:bill.retention,status:'Held'});const paid=Math.round(bill.netPayable*(i%4===0?.65:.85));await Payment.create({paymentCode:`PAY-2026-${String(i).padStart(4,'0')}`,projectId:project._id,clientId:client._id,invoiceId:bill._id,amount:paid,paymentDate:d(-(i%18)),paymentMethod:'Bank',transactionReference:`BANK-${projectCode}`,receivedBy:accountant._id,createdBy:accountant._id});bill.paidAmount=paid;bill.status=paid>=bill.netPayable?'Paid':'Partially Paid';await bill.save()}
 if(progress>15)await FloorCasting.create({projectId:project._id,floorNumber:special?'Ground Floor':floorNames[i%5],plannedCastingDate:d(-12),actualCastingDate:d(-10),castingDate:d(-10),area:1250+(i%6)*100,concreteQuantity:420+(i%8)*10,cementQuantity:190+(i%8)*4,sandQuantity:560,stoneQuantity:690,rodQuantity:7800,manpower:18+(i%8),supervisor:`Supervisor ${i%5+1}`,engineer:'Rahim Ahmed',weather:'Clear',remarks:'Casting completed and recorded.',approvalStatus:'Approved',createdBy:engineer._id,approvedBy:pm._id,approvedAt:d(-10)});
 if(i%20===0)console.log(`Seeded ${i}/100 projects`);
}
// Demonstrate project-specific multi-role access: the same user can have different roles by project.
const pmAssignments=projects.slice(0,50).map((p:any,idx:number)=>({projectId:p._id,roles:idx===0?['Project Manager','Accountant']:['Project Manager'],permissions:[]}));
const engineerAssignments=projects.slice(0,30).map((p:any,idx:number)=>({projectId:p._id,roles:idx===0?['Site Engineer','Site Supervisor']:['Site Engineer'],permissions:[]}));
pm.projectAssignments=pmAssignments as any;pm.projectIds=pmAssignments.map((a:any)=>a.projectId) as any;await pm.save();
engineer.projectAssignments=engineerAssignments as any;engineer.projectIds=engineerAssignments.map((a:any)=>a.projectId) as any;await engineer.save();
await Promise.all([Counter.findByIdAndUpdate('client',{$set:{seq:25}},{upsert:true}),Counter.findByIdAndUpdate('project:2026',{$set:{seq:100}},{upsert:true}),Counter.findByIdAndUpdate('contract:2026',{$set:{seq:100}},{upsert:true}),Counter.findByIdAndUpdate('expense:2026',{$set:{seq:200}},{upsert:true}),Counter.findByIdAndUpdate('payment:2026',{$set:{seq:100}},{upsert:true}),Counter.findByIdAndUpdate('workUpdate:2026',{$set:{seq:100}},{upsert:true}),Counter.findByIdAndUpdate('warehouse',{$set:{seq:101}},{upsert:true}),Counter.findByIdAndUpdate('material',{$set:{seq:5}},{upsert:true})]);
console.log(`Seed complete: ${clients.length} clients, ${projects.length} projects, organization ${org.name}`);console.log('Login: admin@abcconstruction.com / Admin@12345');await mongoose.disconnect();}
main().catch(async e=>{console.error(e);await mongoose.disconnect();process.exit(1)});
