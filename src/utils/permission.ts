/**
 * 权限验证工具类
 *
 * 参考RuoYi-Vue的权限控制机制
 * - v-hasPermi和v-hasRole指令控制按钮/元素显示
 * - RBAC模型：基于角色和权限的双重验证
 */

import type { User } from '../contexts/AuthContext';

/**
 * 超级管理员权限标识
 */
const SUPER_ADMIN = 'admin';
const ALL_PERMISSION = '*:*:*';

/**
 * 检查用户是否有指定权限
 * @param user 用户信息
 * @param permissions 权限标识（单个或数组）
 * @returns 是否有权限
 */
export function checkPermi(user: User | null, permissions: string | string[]): boolean {
  if (!user) return false;

  const userPermissions = user.permissions || [];
  const permissionList = Array.isArray(permissions) ? permissions : [permissions];

  if (permissionList.length === 0) return false;

  // 检查是否有超级权限
  if (userPermissions.includes(ALL_PERMISSION)) {
    return true;
  }

  // 检查是否拥有任一权限（OR逻辑）
  return permissionList.some(permission => {
    return userPermissions.includes(permission);
  });
}

/**
 * 检查用户是否拥有所有指定权限（AND逻辑）
 * @param user 用户信息
 * @param permissions 权限标识数组
 * @returns 是否拥有所有权限
 */
export function checkPermiAnd(user: User | null, permissions: string[]): boolean {
  if (!user) return false;

  const userPermissions = user.permissions || [];

  // 检查是否有超级权限
  if (userPermissions.includes(ALL_PERMISSION)) {
    return true;
  }

  // 检查是否拥有所有权限（AND逻辑）
  return permissions.every(permission => {
    return userPermissions.includes(permission);
  });
}

/**
 * 检查用户是否有指定角色
 * @param user 用户信息
 * @param roles 角色标识（单个或数组）
 * @returns 是否有角色
 */
export function checkRole(user: User | null, roles: string | string[]): boolean {
  if (!user) return false;

  // 获取用户的角色列表
  const userRoles = user.roles || [user.role].filter(Boolean) as string[];
  const roleList = Array.isArray(roles) ? roles : [roles];

  if (roleList.length === 0) return false;

  // 检查是否是超级管理员
  if (userRoles.includes(SUPER_ADMIN)) {
    return true;
  }

  // 检查是否拥有任一角色（OR逻辑）
  return roleList.some(role => {
    return userRoles.includes(role);
  });
}

/**
 * 检查用户是否拥有所有指定角色（AND逻辑）
 * @param user 用户信息
 * @param roles 角色标识数组
 * @returns 是否拥有所有角色
 */
export function checkRoleAnd(user: User | null, roles: string[]): boolean {
  if (!user) return false;

  // 获取用户的角色列表
  const userRoles = user.roles || [user.role].filter(Boolean) as string[];

  // 检查是否是超级管理员
  if (userRoles.includes(SUPER_ADMIN)) {
    return true;
  }

  // 检查是否拥有所有角色（AND逻辑）
  return roles.every(role => {
    return userRoles.includes(role);
  });
}

/**
 * 权限验证工具类
 */
export class AuthUtils {
  /**
   * 检查权限（OR逻辑）
   */
  static hasPermi = checkPermi;

  /**
   * 检查权限（AND逻辑）
   */
  static hasPermiAnd = checkPermiAnd;

  /**
   * 检查角色（OR逻辑）
   */
  static hasRole = checkRole;

  /**
   * 检查角色（AND逻辑）
   */
  static hasRoleAnd = checkRoleAnd;
}

/**
 * 导出类型
 */
export type PermissionChecker = typeof checkPermi;
export type RoleChecker = typeof checkRole;
