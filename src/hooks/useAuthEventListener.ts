/**
 * 认证事件监听Hook
 *
 * 监听token刷新失败等认证事件，并执行相应的处理逻辑
 */

import { useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

/**
 * 认证事件监听Hook
 */
export function useAuthEventListener() {
  const { logout } = useAuth();

  useEffect(() => {
    /**
     * 处理认证登出事件
     * 当token刷新失败时，HTTP工具类会触发此事件
     */
    const handleAuthLogout = async () => {
      console.warn('收到认证登出事件，执行登出操作');
      await logout();
    };

    // 监听认证登出事件
    window.addEventListener('auth:logout', handleAuthLogout);

    // 清理事件监听器
    return () => {
      window.removeEventListener('auth:logout', handleAuthLogout);
    };
  }, [logout]);
}