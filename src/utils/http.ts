/**
 * HTTP请求工具类
 *
 * 支持JWT + Refresh Token双token机制：
 * 1. 使用JWT进行日常API认证
 * 2. 当JWT过期（401）时，自动使用refresh token获取新的JWT
 * 3. 支持请求队列，避免多个并发请求同时触发刷新
 */

import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import { toast } from 'sonner@2.0.3';
import { getApiUrl, API_CONFIG } from '../config';

// 配置常量
const BASE_URL = API_CONFIG.BASE_URL;
const ACCESS_TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';
const GUEST_UUID_KEY = 'guest_uuid';
const GUEST_COOKIE_NAME = 'guest_uuid';
const TOKEN_REFRESH_THRESHOLD = 5 * 60 * 1000; // Token过期前5分钟开始刷新

// 游客UUID Cookie过期时间（30天）
const GUEST_COOKIE_EXPIRY_DAYS = 30;

/**
 * 生成游客UUID（不超过20位）
 * 使用时间戳后10位 + 随机数后9位
 */
export function generateGuestUUID(): string {
  const timestamp = Date.now().toString().slice(-10); // 时间戳后10位
  const random = Math.random().toString(36).substring(2, 11).padEnd(9, '0'); // 随机9位
  return `${timestamp}${random}`; // 总共19位，不超过20位
}

/**
 * 获取客户端IP地址
 * 尝试从多个可能的请求头中获取IP
 */
export function getClientIp(): string {
  // 在浏览器环境中，我们无法直接获取真实IP
  // 这个值会被请求拦截器设置到请求头中
  // 后端会从实际的请求头中获取真实IP
  return 'unknown';
}

/**
 * 设置Cookie
 * @param name Cookie名称
 * @param value Cookie值
 * @param days 过期天数
 */
export function setCookie(name: string, value: string, days: number = GUEST_COOKIE_EXPIRY_DAYS): void {
  const expires = new Date();
  expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
  // 不设置domain，使用当前域名（确保同域名下可共享）
  const cookieValue = `${name}=${value};expires=${expires.toUTCString()};path=/;SameSite=Lax`;
  document.cookie = cookieValue;
  console.log(`[Cookie] Set ${name}=${value}, expires=${expires.toUTCString()}`);
}

/**
 * 获取Cookie值
 * @param name Cookie名称
 * @returns Cookie值或null
 */
export function getCookie(name: string): string | null {
  const nameEQ = `${name}=`;
  const cookies = document.cookie.split(';');
  for (let i = 0; i < cookies.length; i++) {
    let cookie = cookies[i];
    while (cookie.charAt(0) === ' ') {
      cookie = cookie.substring(1, cookie.length);
    }
    if (cookie.indexOf(nameEQ) === 0) {
      const value = cookie.substring(nameEQ.length, cookie.length);
      console.log(`[Cookie] Get ${name}=${value}`);
      return value;
    }
  }
  console.log(`[Cookie] ${name} not found`);
  return null;
}

/**
 * 删除Cookie
 * @param name Cookie名称
 */
export function deleteCookie(name: string): void {
  document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
  console.log(`[Cookie] Delete ${name}`);
}

/**
 * 保存游客UUID到Cookie和LocalStorage
 * @param uuid 游客UUID
 */
export function saveGuestUUID(uuid: string): void {
  // 保存到Cookie（30天过期）
  setCookie(GUEST_COOKIE_NAME, uuid, GUEST_COOKIE_EXPIRY_DAYS);
  // 保存到LocalStorage（长期备份）
  localStorage.setItem(GUEST_UUID_KEY, uuid);
  console.log(`[GuestUUID] 💾 Saved to Cookie + LocalStorage: ${uuid}`);
}

/**
 * 获取游客UUID
 * 优先从Cookie读取，Cookie不存在时从LocalStorage读取
 * @returns 游客UUID或null
 */
export function getGuestUUID(): string | null {
  // 优先从Cookie读取
  let uuid = getCookie(GUEST_COOKIE_NAME);
  if (uuid) {
    console.log(`[GuestUUID] ✓ Found in Cookie: ${uuid}`);
    return uuid;
  }
  // Cookie不存在，尝试从LocalStorage恢复
  uuid = localStorage.getItem(GUEST_UUID_KEY);
  if (uuid) {
    console.log(`[GuestUUID] ✓ Found in LocalStorage: ${uuid}, restoring Cookie`);
    // 恢复Cookie
    setCookie(GUEST_COOKIE_NAME, uuid, GUEST_COOKIE_EXPIRY_DAYS);
    return uuid;
  }
  console.log(`[GuestUUID] ✗ Not found in Cookie or LocalStorage`);
  return null;
}

/**
 * 清除游客UUID
 * @param clearStorage 是否同时清除LocalStorage（默认false，只清除Cookie）
 * 游客UUID应该长期保留，除非用户主动清理浏览器数据
 */
export function clearGuestUUID(clearStorage: boolean = false): void {
  deleteCookie(GUEST_COOKIE_NAME);
  if (clearStorage) {
    localStorage.removeItem(GUEST_UUID_KEY);
    console.log(`[GuestUUID] 🗑 Cleared (Cookie + LocalStorage)`);
  } else {
    const uuid = localStorage.getItem(GUEST_UUID_KEY);
    console.log(`[GuestUUID] 🍪 Cookie cleared, LocalStorage preserved: ${uuid}`);
  }
}

/**
 * 初始化游客UUID
 * 如果不存在则生成新的UUID
 * @returns 游客UUID
 */
export function initGuestUUID(): string {
  let uuid = getGuestUUID();
  if (!uuid) {
    uuid = generateGuestUUID();
    console.log(`[GuestUUID] ★ Generated NEW: ${uuid}`);
    saveGuestUUID(uuid);
  } else {
    console.log(`[GuestUUID] ♻ Reusing existing: ${uuid}`);
  }
  return uuid;
}

// CSR API路径映射 (contract-security-ruoyi)
// 前端调用路径 -> 后端实现路径（来自后端文档）
const CSR_API_PATH_MAP: Record<string, string> = {
  // 认证相关接口
  '/auth/register': '/register',
  '/auth/login': '/contract/auth/login',
  '/guest/login': '/guest/login',  // 游客登录
  '/auth/refresh': '/auth/refresh',
  '/auth/logout': '/auth/logout',
  '/auth/me': '/auth/me',
  '/auth/routers': '/auth/routers',

  // 用户资料接口（后端路径不同）
  '/user/profile': '/system/user/profile',
  '/user/change-password': '/system/user/profile/updatePwd',
};

/**
 * 获取CSR API路径
 * @param path 原始路径
 * @returns 映射后的完整URL
 */
function getCsrApiUrl(path: string): string {
  // 检查是否在路径映射表中
  const mappedPath = CSR_API_PATH_MAP[path];

  if (mappedPath) {
    // 使用映射后的路径，添加csr前缀
    return `${API_CONFIG.BASE_URL}${API_CONFIG.PREFIX_CSR}${mappedPath}`;
  }

  // 默认路径处理
  return getApiUrl(path);
}

// 请求配置接口
interface RequestConfig extends AxiosRequestConfig {
  requireAuth?: boolean;  // 是否需要认证（重命名避免与axios.auth冲突）
  skipRefresh?: boolean;  // 是否跳过自动刷新
}

// API响应接口
interface ApiResponse<T = any> {
  code: number;
  msg: string;
  data: T;
}

// 请求队列项
interface RefreshQueueItem {
  resolve: (token: string) => void;
  reject: (error: any) => void;
}

/**
 * HTTP请求工具类
 */
class HttpClient {
  private instance: AxiosInstance;
  private isRefreshing = false;  // 是否正在刷新token
  private refreshQueue: RefreshQueueItem[] = [];  // 等待刷新的请求队列

  constructor() {
    // 创建axios实例
    this.instance = axios.create({
      baseURL: BASE_URL,
      timeout: 30000,
      withCredentials: true, // 允许携带Cookie，确保游客UUID等Cookie能正确发送
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // 设置请求拦截器
    this.setupRequestInterceptor();

    // 设置响应拦截器
    this.setupResponseInterceptor();
  }

  /**
   * 设置请求拦截器
   */
  private setupRequestInterceptor() {
    this.instance.interceptors.request.use(
      (config) => {
        // 如果需要认证，添加Authorization头
        if (config.requireAuth !== false) {
          const token = this.getAccessToken();
          if (token) {
            config.headers.Authorization = `Bearer ${token}`;
          }
        }

        // 添加请求ID用于调试
        config.headers['X-Request-ID'] = this.generateRequestId();

        // 禁用浏览器的 Basic Auth 弹窗
        config.headers['X-Requested-With'] = 'XMLHttpRequest';

        // 添加IP相关请求头（用于游客登录等场景）
        // 浏览器端无法获取真实IP，这些请求头会被反向代理替换
        const clientIp = getClientIp();
        config.headers['X-Forwarded-For'] = clientIp;
        config.headers['X-Real-IP'] = clientIp;
        config.headers['Proxy-Client-IP'] = clientIp;
        config.headers['WL-Proxy-Client-IP'] = clientIp;

        // 如果是游客登录请求，尝试添加已有的游客UUID到请求头
        if (config.url?.includes('/guest/login')) {
          const guestUUID = getGuestUUID();
          if (guestUUID) {
            config.headers['X-Guest-UUID'] = guestUUID;
            console.log(`[Request] Adding X-Guest-UUID header: ${guestUUID}`);
          } else {
            console.log(`[Request] No existing guest UUID found, will generate new`);
          }
        }

        // 构建完整URL - 使用CSR API映射
        if (config.url && !config.url.startsWith('http')) {
          // 检查是否是认证相关的路径或游客登录
          if (config.url.startsWith('/auth/') || config.url.startsWith('/user/') || config.url.startsWith('/guest/')) {
            config.url = getCsrApiUrl(config.url);
          } else {
            config.url = getApiUrl(config.url);
          }
        }

        // 打印请求详情（用于调试）
        console.log('=== API Request ===');
        console.log('URL:', config.url);
        console.log('Method:', config.method?.toUpperCase());
        console.log('Headers:', JSON.parse(JSON.stringify(config.headers)));
        console.log('Data:', config.data);
        console.log('==================');

        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );
  }

  /**
   * 设置响应拦截器
   */
  private setupResponseInterceptor() {
    this.instance.interceptors.response.use(
      (response: AxiosResponse) => {
        // 处理响应数据格式
        return this.handleSuccessResponse(response);
      },
      async (error: AxiosError) => {
        const originalRequest = error.config as RequestConfig;

        // 处理401未授权错误
        if (error.response?.status === 401 && originalRequest?.requireAuth !== false) {
          // 如果已经在刷新token，将请求加入队列
          if (this.isRefreshing) {
            return this.addToRefreshQueue();
          }

          // 开始刷新token
          if (!originalRequest.skipRefresh) {
            try {
              const newToken = await this.refreshAccessToken();
              this.setAccessToken(newToken);

              // 更新原始请求的token
              originalRequest.headers!.Authorization = `Bearer ${newToken}`;

              // 重新执行原始请求
              return this.instance(originalRequest);
            } catch (refreshError) {
              // 刷新失败，清空tokens并跳转登录
              this.handleRefreshFailed();
              return Promise.reject(refreshError);
            }
          }
        }

        // 处理其他错误
        return this.handleErrorResponse(error);
      }
    );
  }

  /**
   * 处理成功响应
   */
  private handleSuccessResponse(response: AxiosResponse) {
    const { data } = response;

    // 调试日志：打印原始响应（展开完整对象）
    console.log('API Response:', {
      url: response.config.url,
      status: response.status,
      data: JSON.parse(JSON.stringify(data))  // 深拷贝展开
    });

    // 如果响应是标准的API格式 {code, msg, data}
    if (data && typeof data === 'object' && 'code' in data) {
      const apiResponse = data as ApiResponse;

      // 业务码为401，需要触发token刷新
      if (apiResponse.code === 401) {
        const originalRequest = response.config as RequestConfig;

        // 如果不需要认证或跳过刷新，直接reject
        if (originalRequest?.requireAuth === false || originalRequest?.skipRefresh) {
          return Promise.reject(new Error(apiResponse.msg || '认证失败'));
        }

        // 如果已经在刷新token，将请求加入队列
        if (this.isRefreshing) {
          return this.addToRefreshQueue();
        }

        // 开始刷新token
        return (async () => {
          try {
            const newToken = await this.refreshAccessToken();
            this.setAccessToken(newToken);

            // 更新原始请求的token并重新执行
            const updatedRequest = {
              ...originalRequest,
              headers: {
                ...originalRequest.headers,
                Authorization: `Bearer ${newToken}`,
              },
            };

            // 重新执行原始请求
            return this.instance(updatedRequest);
          } catch (refreshError) {
            // 刷新失败，清空tokens并触发登出
            this.handleRefreshFailed();
            return Promise.reject(refreshError);
          }
        })();
      }

      // 支持两种业务码格式：0 表示成功（部分接口）或 200 表示成功（标准格式）
      // 如果业务码不为0或200，视为业务错误
      if (apiResponse.code !== 200 && apiResponse.code !== 0) {
        return Promise.reject(new Error(apiResponse.msg || '请求失败'));
      }

      // 后端可能返回两种格式：
      // 1. {code: 200, msg: "...", data: {...}}  - 标准格式
      // 2. {code: 200, msg: "...", accessToken, refreshToken, user, ...}  - 登录接口格式
      if ('data' in apiResponse && apiResponse.data !== undefined) {
        // 标准格式：返回 data 字段
        console.log('Standard format, returning data field');
        return apiResponse.data;
      } else {
        // 登录接口格式：直接返回整个响应（去掉code和msg）
        console.log('Login format, returning response without code/msg');
        // 创建一个不包含code和msg的新对象
        const { code, msg, ...responseData } = apiResponse as any;
        return responseData;
      }
    }

    // 直接返回原始数据
    console.log('No code field, returning raw data');
    return data;
  }

  /**
   * 处理错误响应
   */
  private handleErrorResponse(error: AxiosError) {
    const status = error.response?.status;
    const message = error.response?.data?.message || error.message;

    // 根据状态码处理不同错误
    switch (status) {
      case 400:
        toast.error('请求参数错误: ' + message);
        break;
      case 403:
        toast.error('没有权限访问该资源');
        break;
      case 404:
        toast.error('请求的资源不存在');
        break;
      case 500:
        toast.error('服务器内部错误: ' + message);
        break;
      case 502:
      case 503:
      case 504:
        toast.error('服务暂时不可用，请稍后重试');
        break;
      default:
        if (!error.response) {
          // 网络错误
          toast.error('网络连接失败，请检查网络设置');
        } else {
          toast.error('请求失败: ' + message);
        }
    }

    return Promise.reject(error);
  }

  /**
   * 刷新访问令牌
   */
  private async refreshAccessToken(): Promise<string> {
    const refreshToken = this.getRefreshToken();

    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    this.isRefreshing = true;

    try {
      // 使用CSR API URL
      const response = await axios.post(getCsrApiUrl('/auth/refresh'), {
        refreshToken,
      }, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      console.log('[Refresh] Response:', response.data);

      // 后端可能返回多种格式：
      // 1. 标准格式：{code: 200, msg: "...", data: {accessToken, refreshToken}}
      // 2. 登录格式：{code: 200, msg: "...", accessToken, refreshToken}
      // 3. 直接格式：{accessToken, refreshToken}
      let accessToken: string;
      let newRefreshToken: string | undefined;

      // 检查响应格式
      if (response.data && typeof response.data === 'object') {
        // 首先检查业务码
        if ('code' in response.data) {
          const code = response.data.code;
          // 检查是否成功（code为200或0）
          if (code !== 200 && code !== 0) {
            throw new Error(response.data.msg || 'Refresh token failed');
          }

          // 优先从data.data获取，如果没有则从根级别获取
          if (response.data.data && typeof response.data.data === 'object' && 'accessToken' in response.data.data) {
            // 标准格式：{code: 200, data: {accessToken, refreshToken}}
            const data = response.data.data;
            accessToken = data.accessToken;
            newRefreshToken = data.refreshToken;
          } else if ('accessToken' in response.data) {
            // 登录格式：{code: 200, accessToken, refreshToken}
            accessToken = response.data.accessToken;
            newRefreshToken = response.data.refreshToken;
          } else {
            throw new Error('Invalid response format: missing accessToken');
          }
        } else if ('accessToken' in response.data) {
          // 直接格式（无code字段）：{accessToken, refreshToken}
          accessToken = response.data.accessToken;
          newRefreshToken = response.data.refreshToken;
        } else {
          throw new Error('Invalid response format: missing accessToken and code');
        }
      } else {
        throw new Error('Invalid response format: response is not an object');
      }

      if (!accessToken) {
        throw new Error('No access token in response');
      }

      // 保存新的tokens
      this.setAccessToken(accessToken);
      if (newRefreshToken) {
        this.setRefreshToken(newRefreshToken);
      }

      // 处理等待队列
      this.processRefreshQueue(accessToken);

      return accessToken;
    } finally {
      this.isRefreshing = false;
    }
  }

  /**
   * 添加请求到刷新队列
   */
  private addToRefreshQueue(): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      this.refreshQueue.push({ resolve, reject });
    });
  }

  /**
   * 处理刷新队列
   */
  private processRefreshQueue(token: string) {
    this.refreshQueue.forEach(({ resolve }) => {
      resolve(token);
    });
    this.refreshQueue = [];
  }

  /**
   * 处理刷新失败
   */
  private handleRefreshFailed() {
    // 清空tokens
    this.clearTokens();

    // 清空队列
    this.refreshQueue.forEach(({ reject }) => {
      reject(new Error('Token refresh failed'));
    });
    this.refreshQueue = [];

    // 触发登出事件（AuthEventListener会处理）
    window.dispatchEvent(new CustomEvent('auth:logout'));

    // 不再重定向页面，避免循环加载
    // 页面状态会在logout()调用后自动更新
  }

  /**
   * 检查token是否即将过期
   */
  private isTokenExpiringSoon(): boolean {
    const token = this.getAccessToken();
    if (!token) return false;

    try {
      // 解析JWT payload
      const payload = JSON.parse(atob(token.split('.')[1]));
      const expirationTime = payload.exp * 1000; // 转换为毫秒
      const currentTime = Date.now();

      return expirationTime - currentTime <= TOKEN_REFRESH_THRESHOLD;
    } catch (error) {
      console.error('Failed to parse JWT token:', error);
      return true; // 解析失败，认为需要刷新
    }
  }

  /**
   * 生成请求ID
   */
  private generateRequestId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  /**
   * HTTP请求方法
   */
  async get<T = any>(url: string, config?: RequestConfig): Promise<T> {
    return this.instance.get(url, config);
  }

  async post<T = any>(url: string, data?: any, config?: RequestConfig): Promise<T> {
    return this.instance.post(url, data, config);
  }

  async put<T = any>(url: string, data?: any, config?: RequestConfig): Promise<T> {
    return this.instance.put(url, data, config);
  }

  async delete<T = any>(url: string, config?: RequestConfig): Promise<T> {
    return this.instance.delete(url, config);
  }

  async patch<T = any>(url: string, data?: any, config?: RequestConfig): Promise<T> {
    return this.instance.patch(url, data, config);
  }

  /**
   * 上传文件
   */
  async upload<T = any>(url: string, formData: FormData, config?: RequestConfig): Promise<T> {
    return this.instance.post(url, formData, {
      ...config,
      headers: {
        'Content-Type': 'multipart/form-data',
        ...config?.headers,
      },
    });
  }

  /**
   * Token管理方法
   */
  setAccessToken(token: string) {
    localStorage.setItem(ACCESS_TOKEN_KEY, token);
  }

  getAccessToken(): string | null {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  }

  setRefreshToken(token: string) {
    localStorage.setItem(REFRESH_TOKEN_KEY, token);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  }

  setAuthToken(accessToken: string, refreshToken?: string) {
    this.setAccessToken(accessToken);
    if (refreshToken) {
      this.setRefreshToken(refreshToken);
    }
  }

  clearTokens() {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  }

  /**
   * 检查是否已登录
   */
  isAuthenticated(): boolean {
    return !!this.getAccessToken();
  }

  /**
   * 预刷新token（在页面加载时检查）
   */
  async preRefreshIfNeeded(): Promise<void> {
    if (this.getRefreshToken() && this.isTokenExpiringSoon() && !this.isRefreshing) {
      try {
        await this.refreshAccessToken();
      } catch (error) {
        console.error('Pre-refresh token failed:', error);
      }
    }
  }

  /**
   * 获取token剩余有效时间（秒）
   */
  getTokenRemainingTime(): number {
    const token = this.getAccessToken();
    if (!token) return 0;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const expirationTime = payload.exp * 1000;
      const currentTime = Date.now();
      const remainingTime = Math.max(0, Math.floor((expirationTime - currentTime) / 1000));
      return remainingTime;
    } catch (error) {
      console.error('Failed to parse JWT token:', error);
      return 0;
    }
  }
}

// 创建并导出单例
export const http = new HttpClient();

// 导出类型
export type { RequestConfig, ApiResponse };

// 默认导出
export default http;