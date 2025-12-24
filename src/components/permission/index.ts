/**
 * 权限控制组件统一导出
 *
 * 提供基于RuoYi-Vue的权限控制机制
 * - HasPermi: 权限控制组件
 * - HasRole: 角色控制组件
 * - useAuthCheck: 权限检查Hook
 */

export { HasPermi } from '../HasPermi';
export type { HasPermiProps } from '../HasPermi';

export { HasRole } from '../HasRole';
export type { HasRoleProps } from '../HasRole';

export { useAuthCheck } from '../../hooks/useAuthCheck';
export type { AuthCheckReturn } from '../../hooks/useAuthCheck';

// 重新导出权限工具类
export {
  checkPermi,
  checkPermiAnd,
  checkRole,
  checkRoleAnd,
  AuthUtils,
  type PermissionChecker,
  type RoleChecker,
} from '../../utils/permission';
