import mongoose from 'mongoose';
import {env} from './env.js';
export async function connectDatabase(){
  mongoose.set('strictQuery',true);
  await mongoose.connect(env.MONGODB_URI,{autoIndex:env.NODE_ENV!=='production',serverSelectionTimeoutMS:8_000});
}
