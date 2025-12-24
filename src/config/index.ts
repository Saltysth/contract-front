/**
 * 全局配置文件
 * 包含应用的所有配置项
 */

// 安全获取环境变量
const getEnv = (key: string, defaultValue: string = ''): string => {
  try {
    return import.meta?.env?.[key] || defaultValue;
  } catch {
    return defaultValue;
  }
};

/**
 * API配置
 */
export const API_CONFIG = {
  // API基础URL - 开发环境使用代理,生产环境使用实际地址
  // BASE_URL: getEnv('VITE_API_BASE_URL', 'http://49.234.23.207:9090'),
  BASE_URL: getEnv('VITE_API_BASE_URL', ''),  // 开发环境使用空字符串,通过Vite代理转发

  // API超时时间（毫秒）
  TIMEOUT: 30000,

  // 是否启用模拟数据（开发环境可设置为true）
  USE_MOCK: getEnv('VITE_USE_MOCK', 'false') === 'true' || false,

  // API版本
  VERSION: 'v1',

  // API前缀
  PREFIX_CSR: '/csr',  // contract-security-ruoyi 认证和权限服务
  PREFIX_MANAGEMENT: '/cm/api/v1',
  PREFIX_FILE_STORAGE: '/cfs/api/v1',
  PREFIX_REVIEW_ENGINE: '/cre/api/v1',
  PREFIX_CONTRACT_MANAGEMENT: '/contract-management/api/v1',
};

/**
 * 应用配置
 */
export const APP_CONFIG = {
  // 应用名称
  APP_NAME: '智能合同审查平台',
  
  // 应用版本
  APP_VERSION: '1.0.0',
  
  // 应用描述
  APP_DESCRIPTION: 'Demo Edition',
  
  // 默认分页大小
  DEFAULT_PAGE_SIZE: 10,
  
  // 最大分页大小
  MAX_PAGE_SIZE: 100,
  
  // 文件上传配置
  UPLOAD: {
    // 最大文件大小（字节）- 50MB
    MAX_FILE_SIZE: 50 * 1024 * 1024,
    
    // 允许的文件类型
    ALLOWED_FILE_TYPES: [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain'
    ],
    
    // 文件类型扩展名
    ALLOWED_EXTENSIONS: ['.pdf', '.doc', '.docx', '.txt'],
  },
  
  // Toast通知配置
  TOAST: {
    POSITION: 'top-right' as const,
    DURATION: 3000,
  },
};

/**
 * 路由配置
 */
export const ROUTE_CONFIG = {
  // 默认首页
  HOME: '/',
  
  // 仪表板
  DASHBOARD: '/',
  
  // 新建合同审查
  CONTRACT_NEW: '/contracts/new',
  
  // 任务中心
  TASKS: '/tasks',
  
  // 任务详情
  TASK_DETAIL: '/tasks/:id',
  
  // 报告页面
  REPORT: '/reports/:taskId',
  
  // 对比页面
  COMPARISON: '/comparison/:taskId',
  
  // 配置管理
  CONFIG: '/config',
  
  // 配置管理 - 审查规则
  CONFIG_REVIEW_RULES: '/config?tab=review-rules',
  
  // 配置管理 - 提示词规则
  CONFIG_PROMPTS: '/config?tab=prompts',
  
  // 配置管理 - 知识库
  CONFIG_KNOWLEDGE: '/config?tab=knowledge',
};

/**
 * 存储配置
 */
export const STORAGE_CONFIG = {
  // LocalStorage键名前缀
  PREFIX: 'contract_review_',
  
  // 用户信息
  USER_INFO: 'user_info',
  
  // 认证令牌
  AUTH_TOKEN: 'auth_token',
  
  // 刷新令牌
  REFRESH_TOKEN: 'refresh_token',
  
  // 主题设置
  THEME: 'theme',
  
  // 语言设置
  LANGUAGE: 'language',
};

/**
 * 业务常量
 */
export const BUSINESS_CONSTANTS = {
  // 规则类型
  RULE_TYPES: {
    SPECIFIC: 'specific',
    FALLBACK: 'fallback',
    EXTENDED: 'extended',
  },
  
  // 规则类型标签
  RULE_TYPE_LABELS: {
    specific: '专属规则',
    fallback: '兜底规则',
    extended: '扩展规则',
  },
  
  // 提示词模式
  PROMPT_MODES: {
    BASIC: 0,
    STANDARD: 1,
    ADVANCED: 2,
  },
  
  // 提示词模式标签
  PROMPT_MODE_LABELS: {
    0: '基础模式',
    1: '标准模式',
    2: '高级模式',
  },

  // 提示词类型
  PROMPT_RULE_TYPES: {
    INNER: 'INNER',    // 内置提示词
    CUSTOM: 'CUSTOM',  // 自定义提示词
  },

  // 提示词类型标签
  PROMPT_RULE_TYPE_LABELS: {
    INNER: '内置提示词',
    CUSTOM: '自定义提示词',
  },

  // 提示词角色
  PROMPT_ROLES: {
    SYSTEM: 'SYSTEM',     // 系统角色
    USER: 'USER',         // 用户角色
    ASSISTANT: 'ASSISTANT', // 助手角色
  },

  // 提示词角色标签
  PROMPT_ROLE_LABELS: {
    SYSTEM: '系统提示词',
    USER: '用户提示词',
    ASSISTANT: '助手提示词',
  },

  // 提示词响应格式
  PROMPT_RESPONSE_FORMATS: [
    'markdown',
    'json',
    'text',
    'html',
  ],
  
  // 任务状态
  TASK_STATUS: {
    PENDING: 'pending',
    PROCESSING: 'processing',
    COMPLETED: 'completed',
    FAILED: 'failed',
    RETRYING: 'retrying',
  },
  
  // 任务状态标签
  TASK_STATUS_LABELS: {
    pending: '待处理',
    processing: '处理中',
    completed: '已完成',
    failed: '失败',
    retrying: '重试中',
  },

  // 合同审查类型
  CONTRACT_REVIEW_TYPES: {
    FULL_REVIEW: 'FULL_REVIEW',
    PARTIAL_REVIEW: 'PARTIAL_REVIEW',
    CUSTOM_REVIEW: 'CUSTOM_REVIEW',
  },

  // 合同审查类型标签
  CONTRACT_REVIEW_TYPE_LABELS: {
    FULL_REVIEW: '全量审查',
    PARTIAL_REVIEW: '部分审查',
    CUSTOM_REVIEW: '个性化审查',
  },
  
  // 风险等级
  RISK_LEVELS: {
    HIGH: 'high',
    MEDIUM: 'medium',
    LOW: 'low',
    NONE: 'none',
  },
  
  // 风险等级标签
  RISK_LEVEL_LABELS: {
    high: '高风险',
    medium: '中风险',
    low: '低风险',
    none: '无风险',
  },
  
  // 合同类型
  CONTRACT_TYPES: [
    '采购合同',
    '销售合同',
    '服务协议',
    '劳动合同',
    '租赁合同',
    '合作协议',
    '保密协议',
  ],
  
  // 条款类型
  CLAUSE_TYPES: [
    '付款条款',
    '交付条款',
    '违约责任',
    '终止条款',
    '知识产权',
    '保密条款',
    '竞业限制',
    '争议解决',
  ],
};

/**
 * 环境变量
 */
export const ENV = {
  // 当前环境
  MODE: getEnv('MODE', 'development'),
  
  // 是否为开发环境
  IS_DEV: getEnv('DEV', 'true') === 'true',
  
  // 是否为生产环境
  IS_PROD: getEnv('PROD', 'false') === 'true',
};

/**
 * 获取完整的API URL
 * @param path API路径
 * @returns 完整的URL
 */
export function getApiUrl(path: string): string {
  // 如果路径已经是完整URL，直接返回
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  
  // 确保路径以/开头
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  
  // 拼接基础URL和路径
  return `${API_CONFIG.BASE_URL}${normalizedPath}`;
}

/**
 * 获取Storage的完整键名
 * @param key 键名
 * @returns 带前缀的键名
 */
export function getStorageKey(key: string): string {
  return `${STORAGE_CONFIG.PREFIX}${key}`;
}

/**
 * 构建路由路径
 * @param route 路由配置
 * @param params 路由参数
 * @returns 完整的路由路径
 */
export function buildRoutePath(route: string, params?: Record<string, string>): string {
  let path = route;
  
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      path = path.replace(`:${key}`, value);
    });
  }
  
  return path;
}

export default {
  API_CONFIG,
  APP_CONFIG,
  ROUTE_CONFIG,
  STORAGE_CONFIG,
  BUSINESS_CONSTANTS,
  ENV,
  getApiUrl,
  getStorageKey,
  buildRoutePath,
};