import {app} from './app.js';
import {connectDatabase} from './config/database.js';
import {env} from './config/env.js';

const server=app.listen(env.PORT,()=>console.log(`API listening on http://localhost:${env.PORT}`));
connectDatabase().then(()=>console.log('MongoDB connected')).catch(error=>{
  console.error('MongoDB connection failed:',error?.message||error);
  if(env.NODE_ENV==='production'){server.close(()=>process.exit(1));}
  else console.error('Development API remains online so /api/auth/status can report the database problem. Configure MONGODB_URI (MongoDB Atlas is recommended for StackBlitz).');
});
