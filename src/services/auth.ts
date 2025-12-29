/**
 * 认证服务 - API接口
 *
 * 功能：
 * - 登录/注册/游客登录
 * - 验证码获取
 * - Token管理（JWT + Refresh Token）
 * - 用户信息获取
 * - 路由菜单获取
 */

import http, { getGuestUUID, saveGuestUUID, initGuestUUID, clearGuestUUID } from '../utils/http';
import type { User } from '../contexts/AuthContext';

/**
 * 登录响应（正式用户和游客登录通用）
 */
export interface LoginResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
  expiresIn?: number; // access token过期时间（秒）
}

/**
 * 验证码响应
 */
export interface CaptchaResponse {
  captchaEnabled: boolean; // 是否启用验证码
  img?: string; // base64编码的验证码图片
  uuid?: string; // 验证码唯一标识
}

/**
 * 路由菜单元数据
 */
export interface RouterMeta {
  title: string;
  icon?: string;
  permissions?: string[];
  roles?: string[];
  showInNav?: boolean;
  navOrder?: number;
  breadcrumb?: string[];
  keepAlive?: boolean;
}

/**
 * 路由菜单项
 */
export interface RouterMenu {
  path: string;
  name: string;
  component?: string;
  meta?: RouterMeta;
  redirect?: string;
  children?: RouterMenu[];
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
// 注意：Token管理功能已迁移到 http 工具类中
// 以下函数仅为兼容性保留，建议直接使用 http 类的方法

/**
 * 保存tokens到localStorage
 * @deprecated 请直接使用 http.setAuthToken()
 */
export function saveTokens(accessToken: string, refreshToken: string) {
  http.setAuthToken(accessToken, refreshToken);
}

/**
 * 获取access token
 * @deprecated 请直接使用 http.getAccessToken()
 */
export function getAccessToken(): string | null {
  return http.getAccessToken();
}

/**
 * 获取refresh token
 * @deprecated 请直接使用 http.getRefreshToken()
 */
export function getRefreshToken(): string | null {
  return http.getRefreshToken();
}

/**
 * 清除所有tokens
 * @deprecated 请直接使用 http.clearTokens()
 */
export function clearTokens() {
  http.clearTokens();
}

/**
 * 刷新access token
 * @description 使用refresh token获取新的access token
 * @returns Promise<RefreshTokenResponse>
 */
export async function refreshAccessToken(): Promise<RefreshTokenResponse> {
  const refreshToken = getRefreshToken();

  if (!refreshToken) {
    throw new Error('No refresh token available');
  }

  try {
    // 使用原生axios请求，避免循环拦截
    const response = await http.post<RefreshTokenResponse>(
      '/auth/refresh',
      { refreshToken },
      { requireAuth: false, skipRefresh: true } // 刷新token时不需要认证，且跳过自动刷新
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
 * 获取验证码
 * @returns Promise<CaptchaResponse>
 */
export async function getCaptcha(): Promise<CaptchaResponse> {
  const response = await http.get<CaptchaResponse>(
    '/csr/captchaImage',
    { requireAuth: false }
  );

  return response;
}

/**
 * 登录
 * @param username 用户名/邮箱/手机号
 * @param password 密码
 * @param code 验证码（可选）
 * @param uuid 验证码UUID（可选）
 * @returns Promise<LoginResponse>
 */
export async function login(
  username: string,
  password: string,
  code?: string,
  uuid?: string
): Promise<LoginResponse> {
  const response = await http.post<LoginResponse>(
    '/auth/login',
    {
      username,
      password,
      code,
      uuid,
    },
    { requireAuth: false }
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
    { requireAuth: false }
  );
}

/**
 * 游客登录
 *
 * 接口: POST /guest/login
 * 请求参数: {"guestUuid": "游客UUID（不超过20位）"}
 * 响应: 与普通登录相同 {user, accessToken, refreshToken}
 *
 * 逻辑：
 * 1. 首次登录：检查本地是否有UUID，没有则生成，发送请求携带UUID
 * 2. 后续登录：自动携带Cookie中的UUID（由请求拦截器处理）
 * 3. 服务器返回用户信息和tokens
 * 4. 用户信息中包含guestUuid字段
 *
 * @returns Promise<LoginResponse>
 */
export async function guestLogin(): Promise<LoginResponse> {
  console.log('[guestLogin] Starting guest login...');

  // 初始化游客UUID（如果不存在则生成新的）
  const guestUUID = initGuestUUID();
  console.log('[guestLogin] Using guest UUID:', guestUUID);

  // 发送游客登录请求
  // 请求拦截器会自动添加：
  // 1. X-Forwarded-For 和 X-Real-IP 请求头（IP相关）
  // 2. X-Guest-UUID 请求头（已有UUID）
  const response = await http.post<LoginResponse>(
    '/guest/login',
    { guestUuid: guestUUID },  // 请求体中携带guestUuid
    { requireAuth: false }
  );

  console.log('[guestLogin] Server response:', response);

  // 保存游客UUID（从返回的用户信息中获取）
  if (response.user?.guestUuid) {
    saveGuestUUID(response.user.guestUuid);
    console.log('[guestLogin] Saved guest UUID from user:', response.user.guestUuid);
  }

  return response;
}

/**
 * 登出
 * @returns Promise<void>
 */
export async function logout(): Promise<void> {
  const refreshToken = getRefreshToken();

  try {
    // 使用 application/x-www-form-urlencoded 格式
    const params = new URLSearchParams();
    params.append('refreshToken', refreshToken);

    await http.post(
      '/auth/logout',
      params,
      {
        requireAuth: true,
        skipRefresh: true,
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      }
    );
  } finally {
    // 无论是否成功，都清除本地tokens
    clearTokens();
    // 不清除游客UUID的LocalStorage，保留游客身份以便下次复用
    // Cookie会被清除（用于身份验证），但LocalStorage保留（用于游客UUID持久化）
    clearGuestUUID(false); // false = 不清除LocalStorage
  }
}

/**
 * 获取当前用户信息
 * @returns Promise<User>
 */
export async function getCurrentUser(): Promise<User> {
  const response = await http.get<{
    permissions: string[];
    roles: string[];
    user: User;
  }>('/auth/me', { requireAuth: true, skipRefresh: false });

  // 后端返回的数据是 { permissions, roles, user } 结构
  // 需要将 user 对象与 permissions/roles 合并后返回
  return {
    ...response.user,
    permissions: response.permissions,
    roles: response.roles,
  };
}

/**
 * 获取用户路由菜单
 * @returns Promise<RouterMenu[]> 用户可访问的路由菜单
 */
export async function getUserRouters(): Promise<RouterMenu[]> {
  return http.get<RouterMenu[]>('/auth/routers', { requireAuth: true });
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
  return http.put<User>('/user/profile', updates, { requireAuth: true });
}

/**
 * 修改密码
 * @param oldPassword 旧密码
 * @param newPassword 新密码
 * @returns Promise<void>
 * @note 后端使用 PUT /system/user/profile/updatePwd
 */
export async function changePassword(oldPassword: string, newPassword: string): Promise<void> {
  await http.put(
    '/user/change-password',
    {
      oldPassword,
      newPassword,
    },
    { requireAuth: true }
  );
}
