/**
 * HasPermi - 权限控制组件
 *
 * 根据用户权限控制子组件的显示
 * 类似RuoYi-Vue的v-hasPermi指令
 */

import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { checkPermi } from '../utils/permission';

export interface HasPermiProps {
  permissions: string | string[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
  mode?: 'any' | 'all'; // any: 满足任一即可, all: 必须全部满足
}

/**
 * 权限控制组件
 * @param permissions 权限标识（单个或数组）
 * @param children 有权限时显示的子组件
 * @param fallback 无权限时显示的组件
 * @param mode 验证模式：any(OR逻辑) 或 all(AND逻辑)
 */
export const HasPermi: React.FC<HasPermiProps> = ({
  permissions,
  children,
  fallback = null,
  mode = 'any',
}) => {
  const { user } = useAuth();

  const hasPermission = mode === 'all'
    ? checkPermi(user, Array.isArray(permissions) ? permissions : [permissions])
    : checkPermi(user, permissions);

  return <>{hasPermission ? children : fallback}</>;
};

export default HasPermi;
