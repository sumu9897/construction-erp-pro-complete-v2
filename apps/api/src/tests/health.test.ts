import {describe,expect,it} from 'vitest';import request from 'supertest';import {app} from '../app.js';
describe('health',()=>{it('returns healthy response',async()=>{const res=await request(app).get('/health');expect(res.status).toBe(200);expect(res.body.success).toBe(true);});});
