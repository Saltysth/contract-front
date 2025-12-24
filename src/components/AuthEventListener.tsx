/**
 * 认证事件监听组件
 *
 * 这是一个内部组件，用于监听和处理认证相关事件
 */

import React from 'react';
import { useAuthEventListener } from '../hooks/useAuthEventListener';

export const AuthEventListener: React.FC = () => {
  useAuthEventListener();

  // 这个组件不渲染任何内容
  return null;
};