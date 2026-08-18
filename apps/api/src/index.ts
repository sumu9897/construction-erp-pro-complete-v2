import { app } from './app.js';
import { connectDatabase } from './config/database.js';

await connectDatabase();

export default app;