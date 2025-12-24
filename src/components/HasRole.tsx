/**
 * HasRole - 角色控制组件
 *
 * 根据用户角色控制子组件的显示
 * 类似RuoYi-Vue的v-hasRole指令
 */

import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { checkRole } from '../utils/permission';

export interface HasRoleProps {
  roles: string | string[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
  mode?: 'any' | 'all'; // any: 满足任一即可, all: 必须全部满足
}

/**
 * 角色控制组件
 * @param roles 角色标识（单个或数组）
 * @param children 有角色时显示的子组件
 * @param fallback 无角色时显示的组件
 * @param mode 验证模式：any(OR逻辑) 或 all(AND逻辑)
 */
export const HasRole: React.FC<HasRoleProps> = ({
  roles,
  children,
  fallback = null,
  mode = 'any',
}) => {
  const { user } = useAuth();

  const hasRolePermission = mode === 'all'
    ? checkRole(user, Array.isArray(roles) ? roles : [roles])
    : checkRole(user, roles);

  return <>{hasRolePermission ? children : fallback}</>;
};

export default HasRole;
