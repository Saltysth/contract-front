/**
 * 加密工具 - 用户信息验证
 *
 * 用于用户名、邮箱、密码等输入格式验证
 *
 * 注意：RSA加密/解密函数（encrypt/decrypt）已不再使用，保留以备将来需要
 */

import JSEncrypt from 'jsencrypt';

// RSA公钥 - 用于加密
const PUBLIC_KEY = `-----BEGIN PUBLIC KEY-----
MFwwDQYJKoZIhvcNAQEBBQADSwAwSAJBAKoR8mX0rGKLqzcWmOzbfj64K8ZIgOdH
nzkXSOVOZbFu/TJhZ7rFAN+eaGkl3C4buccQd/EjEsj9ir7ijT7h96MCAwEAAQ==
-----END PUBLIC KEY-----`;

// RSA私钥 - 用于解密
const PRIVATE_KEY = `-----BEGIN PRIVATE KEY-----
MIIBVAIBADANBgkqhkiG9w0BAQEFAASCAT4wggE6AgEAAkEAqhHyZfSsYourNxaY
7Nt+PrgrxkiA50efORdI5U5lsW79MmFnusUA355oaSXcLhu5xxB38SMSyP2KvuKN
PuH3owIDAQABAkAfoiLyL+Z4lf4Myxk6xUDgLaWGximj20CUf+5BKKnlrK+Ed8gA
kM0HqoTt2UZwA5E2MzS4EI2gjfQhz5X28uqxAiEA3wNFxfrCZlSZHb0gn2zDpWow
cSxQAgiCstxGUoOqlW8CIQDDOerGKH5OmCJ4Z21v+F25WaHYPxCFMvwxpcw99Ecv
DQIgIdhDTIqD2jfYjPTY8Jj3EDGPbH2HHuffvflECt3Ek60CIQCFRlCkHpi7hthh
YhovyloRYsM+IS9h/0BzlEAuO0ktMQIgSPT3aFAgJYwKpqRYKlLDVcflZFCKY7u3
UP8iWi1Qw0Y=
-----END PRIVATE KEY-----`;

/**
 * RSA加密
 * @param text 待加密的文本
 * @returns 加密后的字符串，失败返回空字符串
 */
export function encrypt(text: string): string {
  const encryptor = new JSEncrypt();
  encryptor.setPublicKey(PUBLIC_KEY);
  const encrypted = encryptor.encrypt(text);
  return encrypted || '';
}

/**
 * RSA解密
 * @param text 待解密的文本
 * @returns 解密后的字符串，失败返回空字符串
 */
export function decrypt(text: string): string {
  const encryptor = new JSEncrypt();
  encryptor.setPrivateKey(PRIVATE_KEY);
  const decrypted = encryptor.decrypt(text);
  return decrypted || '';
}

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
