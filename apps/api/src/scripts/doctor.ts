import mongoose from 'mongoose';
import {connectDatabase} from '../config/database.js';
import {User} from '../models/User.js';
import {env} from '../config/env.js';

async function main(){
  console.log('Construction ERP diagnostic');
  console.log(`Environment: ${env.NODE_ENV}`);
  try{
    await connectDatabase();
    console.log('✓ MongoDB connection: OK');
    const count=await User.countDocuments();
    const admin=await User.findOne({email:'admin@abcconstruction.com'}).select('email role isActive').lean();
    console.log(`✓ User records: ${count}`);
    if(admin?.isActive) console.log(`✓ Seed admin: ready (${admin.email}, ${admin.role})`);
    else if(admin) console.log('! Seed admin exists but is inactive. Use the development Repair / create demo admin action or update the account as an authorized administrator.');
    else console.log('! Seed admin not found. Run: npm run seed');
    console.log('✓ Diagnostic complete');
  }catch(error:any){
    console.error('✗ MongoDB connection failed.');
    console.error(error?.message||error);
    console.error('Set MONGODB_URI to a reachable MongoDB instance. In StackBlitz use MongoDB Atlas or another remote MongoDB host.');
    process.exitCode=1;
  }finally{await mongoose.disconnect().catch(()=>undefined);}
}
main();
