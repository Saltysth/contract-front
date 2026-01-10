/**
 * Cookie 管理工具
 *
 * 提供通用的 Cookie 操作函数
 */

import Cookies from 'js-cookie';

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
