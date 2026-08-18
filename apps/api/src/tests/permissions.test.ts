import {describe,expect,it} from 'vitest';import {hasPermission,rolesHavePermission} from '../constants/permissions.js';
describe('RBAC and project multi-role permissions',()=>{
  it('allows admin everything',()=>expect(hasPermission('Admin','bill:delete')).toBe(true));
  it('blocks site engineers from finance',()=>expect(hasPermission('Site Engineer','bill:create')).toBe(false));
  it('allows accountants to work on bills',()=>expect(hasPermission('Accountant','bill:create')).toBe(true));
  it('combines multiple roles on one project',()=>{expect(rolesHavePermission(['Site Engineer','Accountant'],'measurement:update')).toBe(true);expect(rolesHavePermission(['Site Engineer','Accountant'],'payment:create')).toBe(true);});
  it('does not elevate a project viewer',()=>expect(rolesHavePermission(['Viewer'],'bill:create')).toBe(false));
  it('supports explicit project permission overrides',()=>expect(rolesHavePermission(['Viewer'],'material:create',['material:create'])).toBe(true));
});
