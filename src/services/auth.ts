/**
 * 认证服务 - API接口
 *
 * 功能：
 * - 登录/注册/游客登录
 * - Token管理（JWT + Refresh Token）
 * - 用户信息获取
 */

import http from '../utils/http';
import type { User } from '../contexts/AuthContext';

/**
 * 登录响应
 */
export interface LoginResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
  expiresIn?: number; // access token过期时间（秒）
}

/**
 * 注册请求
 */
export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

/**
 * Token刷新响应
 */
export interface RefreshTokenResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn?: number;
}

// ==================== Token管理 ====================

const ACCESS_TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';

/**
 * 保存tokens到localStorage
 */
export function saveTokens(accessToken: string, refreshToken: string) {
  localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  // 同时更新http客户端的token
  http.setAuthToken(accessToken);
}

/**
 * 获取access token
 */
export function getAccessToken(): string | null {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

/**
 * 获取refresh token
 */
export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

/**
 * 清除所有tokens
 */
export function clearTokens() {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  http.clearAuthToken();
}

/**
 * 刷新access token
 */
export async function refreshAccessToken(): Promise<RefreshTokenResponse> {
  const refreshToken = getRefreshToken();
  
  if (!refreshToken) {
    throw new Error('No refresh token available');
  }

  try {
    const response = await http.post<RefreshTokenResponse>(
      '/auth/refresh',
      { refreshToken },
      { auth: false } // 刷新token时不需要认证
    );

    // 保存新的tokens
    saveTokens(response.accessToken, response.refreshToken);

    return response;
  } catch (error) {
    // 刷新失败，清除tokens
    clearTokens();
    throw error;
  }
}

// ==================== 认证API ====================

/**
 * 登录
 * @param username 用户名/邮箱/手机号
 * @param password 密码
 * @returns Promise<LoginResponse>
 */
export async function login(username: string, password: string): Promise<LoginResponse> {
  const response = await http.post<LoginResponse>(
    '/auth/login',
    {
      username,
      password,
    },
    { auth: false }
  );

  return response;
}

/**
 * 注册
 * @param username 用户名
 * @param email 邮箱
 * @param password 密码
 * @returns Promise<void>
 */
export async function register(username: string, email: string, password: string): Promise<void> {
  await http.post(
    '/auth/register',
    {
      username,
      email,
      password,
    },
    { auth: false }
  );
}

/**
 * 游客登录
 * @returns Promise<LoginResponse>
 */
export async function guestLogin(): Promise<LoginResponse> {
  const response = await http.post<LoginResponse>(
    '/auth/guest',
    {},
    { auth: false }
  );

  return response;
}

/**
 * 登出
 * @returns Promise<void>
 */
export async function logout(): Promise<void> {
  const refreshToken = getRefreshToken();
  
  try {
    await http.post(
      '/auth/logout',
      { refreshToken },
      { auth: true }
    );
  } finally {
    // 无论是否成功，都清除本地tokens
    clearTokens();
  }
}

/**
 * 获取当前用户信息
 * @returns Promise<User>
 */
export async function getCurrentUser(): Promise<User> {
  return http.get<User>('/auth/me', { auth: true });
}

/**
 * 更新用户资料
 * @param updates 要更新的字段
 * @returns Promise<User>
 */
export async function updateUserProfile(updates: {
  nickname?: string;
  email?: string;
  phone?: string;
  avatar?: string;
}): Promise<User> {
  return http.put<User>('/user/profile', updates, { auth: true });
}

/**
 * 修改密码
 * @param oldPassword 旧密码
 * @param newPassword 新密码
 * @returns Promise<void>
 */
export async function changePassword(oldPassword: string, newPassword: string): Promise<void> {
  await http.post(
    '/user/change-password',
    {
      oldPassword,
      newPassword,
    },
    { auth: true }
  );
}
