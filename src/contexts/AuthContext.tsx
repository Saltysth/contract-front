/**
 * 认证上下文 - 全局用户状态管理
 * 
 * 功能：
 * - JWT + Refresh Token双token机制
 * - 自动刷新access token
 * - 用户信息管理
 * - 登录/注册/登出
 */

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import * as authApi from '../services/auth';
import http from '../utils/http';

/**
 * 用户信息接口
 */
export interface User {
  id: number | string;
  username: string;
  email?: string;
  phone?: string;
  avatar?: string;
  nickname?: string;
  role?: string;
  roles?: string[];  // 支持多角色
  permissions?: string[];  // 用户权限列表
  createdAt?: string;
  // 游客用户特有字段
  guestUuid?: string;
}

/**
 * 认证上下文接口
 */
interface AuthContextType {
  // 用户信息
  user: User | null;
  // 是否已登录
  isAuthenticated: boolean;
  // 是否为游客
  isGuest: boolean;
  // 是否可以创建任务（已登录且非游客）
  canCreateTask: boolean;
  // 是否加载中
  loading: boolean;
  // token剩余时间（秒）
  tokenRemainingTime: number;
  // 登录
  login: (username: string, password: string, code?: string, uuid?: string) => Promise<void>;
  // 注册
  register: (username: string, email: string, password: string) => Promise<void>;
  // 游客登录
  guestLogin: () => Promise<void>;
  // 登出
  logout: () => Promise<void>;
  // 刷新用户信息
  refreshUser: () => Promise<void>;
  // 更新用户信息
  updateUser: (user: Partial<User>) => void;
  // 手动刷新token
  refreshToken: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * 认证Provider组件
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isGuest, setIsGuest] = useState(false);
  const [tokenRemainingTime, setTokenRemainingTime] = useState(0);
  const refreshTimerRef = useRef<NodeJS.Timeout | null>(null);

  /**
   * 初始化 - 从localStorage恢复登录状态
   */
  useEffect(() => {
    const initAuth = async () => {
      const accessToken = http.getAccessToken();
      const refreshToken = http.getRefreshToken();

      // 只有在存在 accessToken 时才尝试获取用户信息
      if (!accessToken) {
        // 没有 token，直接设置为未登录状态
        setLoading(false);
        return;
      }

      try {
        // 如果有 refreshToken，预刷新token（如果即将过期）
        if (refreshToken) {
          await http.preRefreshIfNeeded();
        }

        // 尝试获取用户信息
        const userInfo = await authApi.getCurrentUser();
        setUser(userInfo);

        // 检查是否为游客：roles包含'guest'或role为'guest'或'GUEST'
        const roles = userInfo.roles || [];
        const isGuestUser = roles.some(r => r.toLowerCase() === 'guest') ||
                           userInfo.role?.toLowerCase() === 'guest';
        setIsGuest(isGuestUser);

        // 启动token刷新定时器（游客用户现在也有refreshToken）
        if (refreshToken) {
          startTokenRefreshTimer();
        }
      } catch (error) {
        console.error('初始化认证失败:', error);
        // 清除无效token
        http.clearTokens();
        setUser(null);
        setIsGuest(false);
      } finally {
        setLoading(false);
      }
    };

    // 设置超时,确保即使初始化失败也不会永久阻塞
    const timeoutId = setTimeout(() => {
      setLoading(false);
    }, 3000);

    initAuth().finally(() => {
      clearTimeout(timeoutId);
    });
  }, []);

  /**
   * Token刷新定时器
   */
  const startTokenRefreshTimer = () => {
    // 清除现有定时器
    if (refreshTimerRef.current) {
      clearInterval(refreshTimerRef.current);
    }

    // 每分钟检查一次token
    refreshTimerRef.current = setInterval(() => {
      const remainingTime = http.getTokenRemainingTime();
      setTokenRemainingTime(remainingTime);

      // 如果token即将过期（5分钟内），自动刷新
      if (remainingTime > 0 && remainingTime <= 300) {
        refreshToken().catch(console.error);
      }
    }, 60000); // 每分钟检查一次
  };

  /**
   * 停止token刷新定时器
   */
  const stopTokenRefreshTimer = () => {
    if (refreshTimerRef.current) {
      clearInterval(refreshTimerRef.current);
      refreshTimerRef.current = null;
    }
  };

  /**
   * 组件卸载时清理
   */
  useEffect(() => {
    return () => {
      stopTokenRefreshTimer();
    };
  }, []);

  /**
   * 登录
   */
  const login = useCallback(async (username: string, password: string, code?: string, uuid?: string) => {
    setLoading(true);
    try {
      const { user: userInfo, accessToken, refreshToken } = await authApi.login(username, password, code, uuid);

      // 保存tokens
      http.setAuthToken(accessToken, refreshToken);

      // 设置用户信息
      setUser(userInfo);
      
      // 检查是否为游客：roles包含'guest'或role为'guest'或'GUEST'
      const roles = userInfo.roles || [];
      const isGuestUser = roles.some(r => r.toLowerCase() === 'guest') || 
                         userInfo.role?.toLowerCase() === 'guest';
      setIsGuest(isGuestUser);

      // 启动token刷新定时器
      startTokenRefreshTimer();
    } catch (error) {
      console.error('登录失败:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * 注册
   */
  const register = useCallback(async (username: string, email: string, password: string) => {
    setLoading(true);
    try {
      await authApi.register(username, email, password);
      // 注册成功后自动登录
      await login(username, password);
    } catch (error) {
      console.error('注册失败:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [login]);

  /**
   * 游客登录
   */
  const guestLogin = useCallback(async () => {
    setLoading(true);
    try {
      // 游客登录现在返回和普通登录相同的格式：{user, accessToken, refreshToken}
      const { user: userInfo, accessToken, refreshToken } = await authApi.guestLogin();

      // 保存tokens
      http.setAuthToken(accessToken, refreshToken);

      // 设置用户信息
      setUser(userInfo);

      // 游客登录始终设置为游客
      setIsGuest(true);

      // 启动token刷新定时器
      startTokenRefreshTimer();
    } catch (error) {
      console.error('游客登录失败:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * 登出
   */
  const logout = useCallback(async () => {
    try {
      // 调用登出API
      await authApi.logout();
    } catch (error) {
      console.error('登出失败:', error);
    } finally {
      // 清除本地状态
      stopTokenRefreshTimer();
      http.clearTokens();
      setUser(null);
      setIsGuest(false);
      setTokenRemainingTime(0);
    }
  }, []);

  /**
   * 刷新用户信息
   */
  const refreshUser = useCallback(async () => {
    try {
      const userInfo = await authApi.getCurrentUser();
      setUser(userInfo);
      
      // 检查是否为游客：roles包含'guest'或role为'guest'或'GUEST'
      const roles = userInfo.roles || [];
      const isGuestUser = roles.some(r => r.toLowerCase() === 'guest') || 
                         userInfo.role?.toLowerCase() === 'guest';
      setIsGuest(isGuestUser);
    } catch (error) {
      console.error('刷新用户信息失败:', error);
      throw error;
    }
  }, []);

  /**
   * 更新用户信息（本地）
   */
  const updateUser = useCallback((updates: Partial<User>) => {
    setUser(prev => prev ? { ...prev, ...updates } : null);
  }, []);

  /**
   * 手动刷新token
   */
  const refreshToken = useCallback(async () => {
    try {
      await authApi.refreshAccessToken();
      // 刷新成功后，更新token剩余时间
      const remainingTime = http.getTokenRemainingTime();
      setTokenRemainingTime(remainingTime);
    } catch (error) {
      console.error('手动刷新token失败:', error);
      throw error;
    }
  }, []);

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isGuest,
    canCreateTask: !!user && !isGuest,
    loading,
    tokenRemainingTime,
    login,
    register,
    guestLogin,
    logout,
    refreshUser,
    updateUser,
    refreshToken,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * 使用认证上下文的Hook
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
