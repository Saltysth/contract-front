/**
 * 验证工具 - 用户信息验证
 *
 * 用于验证用户名、邮箱、密码等输入格式
 */

/**
 * 验证密码强度
 * 规则：5-20字符，不能包含非法字符
 * @param password 密码
 * @returns { valid: boolean, message?: string }
 */
export function validatePassword(password: string): { valid: boolean; message?: string } {
  // 检查长度
  if (!password || password.length < 5) {
    return { valid: false, message: '密码至少需要5个字符' };
  }
  
  if (password.length > 20) {
    return { valid: false, message: '密码不能超过20个字符' };
  }
  
  // 检查非法字符（只允许字母、数字、常见特殊字符）
  const validPattern = /^[a-zA-Z0-9!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]*$/;
  if (!validPattern.test(password)) {
    return { valid: false, message: '密码包含非法字符' };
  }
  
  return { valid: true };
}

/**
 * 验证用户名
 * 规则：3-20字符，只能包含字母、数字、下划线
 * @param username 用户名
 * @returns { valid: boolean, message?: string }
 */
export function validateUsername(username: string): { valid: boolean; message?: string } {
  if (!username || username.length < 3) {
    return { valid: false, message: '用户名至少需要3个字符' };
  }
  
  if (username.length > 20) {
    return { valid: false, message: '用户名不能超过20个字符' };
  }
  
  const validPattern = /^[a-zA-Z0-9_]+$/;
  if (!validPattern.test(username)) {
    return { valid: false, message: '用户名只能包含字母、数字、下划线' };
  }
  
  return { valid: true };
}

/**
 * 验证邮箱
 * @param email 邮箱
 * @returns { valid: boolean, message?: string }
 */
export function validateEmail(email: string): { valid: boolean; message?: string } {
  if (!email) {
    return { valid: false, message: '邮箱不能为空' };
  }
  
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    return { valid: false, message: '邮箱格式不正确' };
  }
  
  return { valid: true };
}
