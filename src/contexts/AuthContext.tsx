/**
 * 认证上下文 - 全局用户状态管理
 * 
 * 功能：
 * - JWT + Refresh Token双token机制
 * - 自动刷新access token
 * - 用户信息管理
 * - 登录/注册/登出
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as authApi from '../services/auth';

/**
 * 用户信息接口
 */
export interface User {
  id: string;
  username: string;
  email?: string;
  phone?: string;
  avatar?: string;
  nickname?: string;
  role?: string;
  permissions?: string[];
  createdAt?: string;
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
  // 是否加载中
  loading: boolean;
  // 登录
  login: (username: string, password: string) => Promise<void>;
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
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * 认证Provider组件
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isGuest, setIsGuest] = useState(false);

  /**
   * 初始化 - 从localStorage恢复登录状态
   */
  useEffect(() => {
    const initAuth = async () => {
      try {
        const accessToken = authApi.getAccessToken();
        const refreshToken = authApi.getRefreshToken();
        
        if (accessToken && refreshToken) {
          // 尝试获取用户信息
          const userInfo = await authApi.getCurrentUser();
          setUser(userInfo);
          setIsGuest(userInfo.role === 'GUEST');
        }
      } catch (error) {
        console.error('初始化认证失败:', error);
        // 清除无效token
        authApi.clearTokens();
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  /**
   * 登录
   */
  const login = useCallback(async (username: string, password: string) => {
    setLoading(true);
    try {
      const { user: userInfo, accessToken, refreshToken } = await authApi.login(username, password);
      
      // 保存tokens
      authApi.saveTokens(accessToken, refreshToken);
      
      // 设置用户信息
      setUser(userInfo);
      setIsGuest(false);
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
      const { user: userInfo, accessToken, refreshToken } = await authApi.guestLogin();
      
      // 保存tokens
      authApi.saveTokens(accessToken, refreshToken);
      
      // 设置用户信息
      setUser(userInfo);
      setIsGuest(true);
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
      authApi.clearTokens();
      setUser(null);
      setIsGuest(false);
    }
  }, []);

  /**
   * 刷新用户信息
   */
  const refreshUser = useCallback(async () => {
    try {
      const userInfo = await authApi.getCurrentUser();
      setUser(userInfo);
      setIsGuest(userInfo.role === 'GUEST');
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

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isGuest,
    loading,
    login,
    register,
    guestLogin,
    logout,
    refreshUser,
    updateUser,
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
