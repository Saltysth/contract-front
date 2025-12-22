/**
 * HTTP请求工具类
 * 封装fetch API，提供统一的请求处理、错误处理和拦截器功能
 */

import { API_CONFIG, getApiUrl } from '../config';

/**
 * 请求配置接口
 */
interface RequestConfig extends RequestInit {
  // 是否需要认证token
  auth?: boolean;
  // 请求超时时间（毫秒）
  timeout?: number;
  // 是否返回完整响应（包含headers等）
  fullResponse?: boolean;
}

/**
 * API响应接口
 */
interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
  timestamp: number;
}

/**
 * HTTP错误类
 */
class HttpError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: number,
    public data?: any
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

/**
 * 请求拦截器类型
 */
type RequestInterceptor = (config: RequestConfig) => RequestConfig | Promise<RequestConfig>;

/**
 * 响应拦截器类型
 */
type ResponseInterceptor = (response: Response) => Response | Promise<Response>;

/**
 * 错误拦截器类型
 */
type ErrorInterceptor = (error: HttpError) => HttpError | Promise<HttpError>;

/**
 * HTTP客户端类
 */
class HttpClient {
  private requestInterceptors: RequestInterceptor[] = [];
  private responseInterceptors: ResponseInterceptor[] = [];
  private errorInterceptors: ErrorInterceptor[] = [];

  /**
   * 添加请求拦截器
   */
  addRequestInterceptor(interceptor: RequestInterceptor) {
    this.requestInterceptors.push(interceptor);
  }

  /**
   * 添加响应拦截器
   */
  addResponseInterceptor(interceptor: ResponseInterceptor) {
    this.responseInterceptors.push(interceptor);
  }

  /**
   * 添加错误拦截器
   */
  addErrorInterceptor(interceptor: ErrorInterceptor) {
    this.errorInterceptors.push(interceptor);
  }

  /**
   * 执行请求拦截器
   */
  private async runRequestInterceptors(config: RequestConfig): Promise<RequestConfig> {
    let result = config;
    for (const interceptor of this.requestInterceptors) {
      result = await interceptor(result);
    }
    return result;
  }

  /**
   * 执行响应拦截器
   */
  private async runResponseInterceptors(response: Response): Promise<Response> {
    let result = response;
    for (const interceptor of this.responseInterceptors) {
      result = await interceptor(result);
    }
    return result;
  }

  /**
   * 执行错误拦截器
   */
  private async runErrorInterceptors(error: HttpError): Promise<HttpError> {
    let result = error;
    for (const interceptor of this.errorInterceptors) {
      result = await interceptor(result);
    }
    return result;
  }

  /**
   * 发送HTTP请求
   */
  async request<T = any>(url: string, config: RequestConfig = {}): Promise<T> {
      // 应用拦截器
      config = await this.runRequestInterceptors(config);

      // 设置默认值
      const {
          auth = false,
          timeout = API_CONFIG.TIMEOUT,
          fullResponse = false,
          ...fetchConfig
      } = config;

      // 构建完整URL
      const fullUrl = getApiUrl(url);

      // 设置默认headers
      const headers = new Headers(fetchConfig.headers);

      // 【核心修复】仅当body不是FormData时，才自动设置Content-Type为application/json
      if (
          !headers.has('Content-Type')
          && fetchConfig.body
          && !(fetchConfig.body instanceof FormData) // 排除FormData类型
      ) {
          headers.set('Content-Type', 'application/json');
      }

      // 添加认证token
      if (auth) {
          const token = this.getAuthToken();
          if (token) {
              headers.set('Authorization', `Bearer ${token}`);
          }
      }

      fetchConfig.headers = headers;

    try {
      // 创建超时控制器
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);

      // 发送请求
      let response = await fetch(fullUrl, {
        ...fetchConfig,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      // 应用响应拦截器
      response = await this.runResponseInterceptors(response);

      // 检查响应状态
      if (!response.ok) {
        throw new HttpError(
          `HTTP Error: ${response.status} ${response.statusText}`,
          response.status
        );
      }

      // 处理204 No Content响应
      if (response.status === 204) {
        return null as T;
      }

      // 解析响应
      const data = await response.json();

      // 如果需要完整响应
      if (fullResponse) {
        return data;
      }

      // 处理业务响应格式
      if (this.isApiResponse(data)) {
        if (data.code !== 200 && data.code !== 0) {
          throw new HttpError(
            data.message || 'Request failed',
            response.status,
            data.code,
            data.data
          );
        }
        return data.data;
      }

      return data;
    } catch (error: any) {
      // 处理错误
      let httpError: HttpError;

      if (error instanceof HttpError) {
        httpError = error;
      } else if (error.name === 'AbortError') {
        httpError = new HttpError('Request timeout', 408);
      } else {
        httpError = new HttpError(
          error.message || 'Network error',
          0
        );
      }

      // 应用错误拦截器
      httpError = await this.runErrorInterceptors(httpError);

      throw httpError;
    }
  }

  /**
   * GET请求
   */
  get<T = any>(url: string, config?: RequestConfig): Promise<T> {
    return this.request<T>(url, {
      ...config,
      method: 'GET',
    });
  }

  /**
   * POST请求
   */
  post<T = any>(url: string, data?: any, config?: RequestConfig): Promise<T> {
    return this.request<T>(url, {
      ...config,
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  /**
   * PUT请求
   */
  put<T = any>(url: string, data?: any, config?: RequestConfig): Promise<T> {
    return this.request<T>(url, {
      ...config,
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  /**
   * PATCH请求
   */
  patch<T = any>(url: string, data?: any, config?: RequestConfig): Promise<T> {
    return this.request<T>(url, {
      ...config,
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  /**
   * DELETE请求
   */
  delete<T = any>(url: string, config?: RequestConfig): Promise<T> {
    return this.request<T>(url, {
      ...config,
      method: 'DELETE',
    });
  }

  /**
   * 上传文件
   */
  upload<T = any>(url: string, formData: FormData, config?: RequestConfig): Promise<T> {
    const headers = new Headers(config?.headers);
    // 不设置Content-Type，让浏览器自动设置boundary
    headers.delete('Content-Type');

    return this.request<T>(url, {
      ...config,
      method: 'POST',
      headers,
      body: formData,
    });
  }

  /**
   * 下载文件
   */
  async download(url: string, filename?: string, config?: RequestConfig): Promise<void> {
    const response = await fetch(getApiUrl(url), {
      ...config,
      method: config?.method || 'GET',
    });

    if (!response.ok) {
      throw new HttpError(
        `Download failed: ${response.status} ${response.statusText}`,
        response.status
      );
    }

    const blob = await response.blob();
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = filename || this.getFilenameFromResponse(response) || 'download';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(downloadUrl);
  }

  /**
   * 判断是否为API响应格式
   */
  private isApiResponse(data: any): data is ApiResponse {
    return (
      data &&
      typeof data === 'object' &&
      'code' in data &&
      'message' in data &&
      'data' in data
    );
  }

  /**
   * 从响应头获取文件名
   */
  private getFilenameFromResponse(response: Response): string | null {
    const disposition = response.headers.get('content-disposition');
    if (disposition) {
      const matches = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/.exec(disposition);
      if (matches && matches[1]) {
        return matches[1].replace(/['"]/g, '');
      }
    }
    return null;
  }

  /**
   * 获取认证token
   */
  private getAuthToken(): string | null {
    // TODO: 从localStorage或其他存储中获取token
    return localStorage.getItem('auth_token');
  }

  /**
   * 设置认证token
   */
  setAuthToken(token: string) {
    localStorage.setItem('auth_token', token);
  }

  /**
   * 清除认证token
   */
  clearAuthToken() {
    localStorage.removeItem('auth_token');
  }
}

// 创建默认实例
const http = new HttpClient();

// 添加默认请求拦截器
http.addRequestInterceptor((config) => {
  console.log('Request:', config);
  return config;
});

// 添加默认响应拦截器
http.addResponseInterceptor((response) => {
  console.log('Response:', response.status, response.statusText);
  return response;
});

// 添加默认错误拦截器
http.addErrorInterceptor((error) => {
  console.error('HTTP Error:', error.message, error.status);

  // 根据错误状态码进行处理
  switch (error.status) {
    case 401:
      // 未授权，尝试刷新token
      handleUnauthorized();
      break;
    case 403:
      // 无权限
      console.error('Access denied');
      break;
    case 404:
      console.error('Resource not found');
      break;
    case 500:
      console.error('Server error');
      break;
  }

  return error;
});

/**
 * 处理401未授权错误
 * 尝试使用refresh token刷新access token
 */
let isRefreshing = false;
let refreshPromise: Promise<void> | null = null;

async function handleUnauthorized() {
  // 如果正在刷新，等待刷新完成
  if (isRefreshing && refreshPromise) {
    return refreshPromise;
  }

  isRefreshing = true;

  // 动态导入避免循环依赖
  refreshPromise = import('../services/auth')
    .then(async (authModule) => {
      const refreshToken = authModule.getRefreshToken();

      if (!refreshToken) {
        // 没有refresh token，清除本地状态
        http.clearAuthToken();
        authModule.clearTokens();
        // 可以选择跳转到登录页或显示登录对话框
        // window.location.href = '/';
        return;
      }

      try {
        // 尝试刷新token
        await authModule.refreshAccessToken();
        console.log('Token刷新成功');
      } catch (error) {
        // 刷新失败，清除token
        console.error('Token刷新失败:', error);
        authModule.clearTokens();
        // window.location.href = '/';
      }
    })
    .finally(() => {
      isRefreshing = false;
      refreshPromise = null;
    });

  return refreshPromise;
}

export default http;
export { HttpClient, HttpError };
export type { RequestConfig, ApiResponse };