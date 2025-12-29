/**
 * Cookie 管理工具
 *
 * 用于管理用户登录信息的本地存储，包括：
 * - 用户名存储（明文）
 * - 密码存储（RSA加密）
 * - 记住密码标记
 */

import Cookies from 'js-cookie';
import { encrypt, decrypt } from './crypto';

// Cookie 键名常量
export const COOKIE_KEYS = {
  USERNAME: 'remembered_username',
  PASSWORD: 'remembered_password',
  REMEMBER_ME: 'remember_me',
} as const;

// Cookie 过期时间（天）
const COOKIE_EXPIRES_DAYS = 30;

/**
 * 设置 Cookie
 * @param key Cookie 键名
 * @param value Cookie 值
 * @param expires 过期天数，默认 30 天
 */
export function setCookie(key: string, value: string, expires: number = COOKIE_EXPIRES_DAYS): void {
  Cookies.set(key, value, { expires });
}

/**
 * 获取 Cookie
 * @param key Cookie 键名
 * @returns Cookie 值，不存在返回 undefined
 */
export function getCookie(key: string): string | undefined {
  return Cookies.get(key);
}

/**
 * 删除 Cookie
 * @param key Cookie 键名
 */
export function removeCookie(key: string): void {
  Cookies.remove(key);
}

/**
 * 保存登录信息到 Cookie
 * @param username 用户名
 * @param password 密码（明文，内部会加密）
 * @param rememberMe 是否记住密码
 */
export function saveLoginInfo(username: string, password: string, rememberMe: boolean): void {
  if (rememberMe) {
    // 用户名明文存储
    setCookie(COOKIE_KEYS.USERNAME, username);

    // 密码 RSA 加密后存储
    const encryptedPassword = encrypt(password);
    if (encryptedPassword) {
      setCookie(COOKIE_KEYS.PASSWORD, encryptedPassword);
    }

    // 记住密码标记
    setCookie(COOKIE_KEYS.REMEMBER_ME, 'true');
  } else {
    // 清除记住的信息
    clearLoginInfo();
  }
}

/**
 * 从 Cookie 读取登录信息
 * @returns 登录信息对象
 */
export function getLoginInfo(): {
  username: string;
  password: string;
  rememberMe: boolean;
} {
  const username = getCookie(COOKIE_KEYS.USERNAME) || '';
  const encryptedPassword = getCookie(COOKIE_KEYS.PASSWORD) || '';
  const rememberMe = getCookie(COOKIE_KEYS.REMEMBER_ME) === 'true';

  // 解密密码
  let password = '';
  if (encryptedPassword) {
    password = decrypt(encryptedPassword);
  }

  return {
    username,
    password,
    rememberMe,
  };
}

/**
 * 清除登录信息 Cookie
 */
export function clearLoginInfo(): void {
  removeCookie(COOKIE_KEYS.USERNAME);
  removeCookie(COOKIE_KEYS.PASSWORD);
  removeCookie(COOKIE_KEYS.REMEMBER_ME);
}

/**
 * 检查是否有记住的登录信息
 * @returns 是否有记住的信息
 */
export function hasRememberedLoginInfo(): boolean {
  return !!getCookie(COOKIE_KEYS.REMEMBER_ME);
}
