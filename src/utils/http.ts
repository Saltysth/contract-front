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
const TOKEN_REFRESH_THRESHOLD = 5 * 60 * 1000; // Token过期前5分钟开始刷新

// CSR API路径映射 (contract-security-ruoyi)
// 前端调用路径 -> 后端实现路径（来自后端文档）
const CSR_API_PATH_MAP: Record<string, string> = {
  // 认证相关接口
  '/auth/register': '/register',
  '/auth/login': '/contract/auth/login',
  '/auth/guest': '/auth/guest',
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

        // 构建完整URL - 使用CSR API映射
        if (config.url && !config.url.startsWith('http')) {
          // 检查是否是认证相关的路径
          if (config.url.startsWith('/auth/') || config.url.startsWith('/user/')) {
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

      const { accessToken, refreshToken: newRefreshToken } = response.data.data;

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