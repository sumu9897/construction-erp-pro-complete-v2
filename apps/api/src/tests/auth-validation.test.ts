import {describe,expect,it} from 'vitest';import {changePasswordSchema,forgotPasswordSchema,resetPasswordSchema} from '../validators/schemas.js';
describe('password recovery validation',()=>{
 it('accepts a valid forgot-password email',()=>expect(forgotPasswordSchema.safeParse({body:{email:'admin@example.com'},params:{},query:{}}).success).toBe(true));
 it('rejects weak reset passwords',()=>expect(resetPasswordSchema.safeParse({body:{token:'a'.repeat(64),password:'short'},params:{},query:{}}).success).toBe(false));
 it('rejects reusing the current password',()=>expect(changePasswordSchema.safeParse({body:{currentPassword:'StrongPass123',newPassword:'StrongPass123'},params:{},query:{}}).success).toBe(false));
});
