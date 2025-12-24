/**
 * useAuthCheck - 权限检查Hook
 *
 * 提供权限和角色检查的方法
 */

import { useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { checkPermi, checkPermiAnd, checkRole, checkRoleAnd } from '../utils/permission';

export interface AuthCheckReturn {
  /** 检查权限（OR逻辑） */
  checkPermi: (permissions: string | string[]) => boolean;
  /** 检查权限（AND逻辑） */
  checkPermiAnd: (permissions: string[]) => boolean;
  /** 检查角色（OR逻辑） */
  checkRole: (roles: string | string[]) => boolean;
  /** 检查角色（AND逻辑） */
  checkRoleAnd: (roles: string[]) => boolean;
}

/**
 * 权限检查Hook
 * @returns 权限检查方法集合
 */
export const useAuthCheck = (): AuthCheckReturn => {
  const { user } = useAuth();

  return {
    checkPermi: useCallback((permissions: string | string[]) => {
      return checkPermi(user, permissions);
    }, [user]),

    checkPermiAnd: useCallback((permissions: string[]) => {
      return checkPermiAnd(user, permissions);
    }, [user]),

    checkRole: useCallback((roles: string | string[]) => {
      return checkRole(user, roles);
    }, [user]),

    checkRoleAnd: useCallback((roles: string[]) => {
      return checkRoleAnd(user, roles);
    }, [user]),
  };
};

export default useAuthCheck;
