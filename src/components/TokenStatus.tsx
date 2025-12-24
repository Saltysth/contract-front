/**
 * Token状态显示组件
 *
 * 显示当前token的剩余时间和状态
 */

import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Button } from './ui/button';
import { RefreshCw, Clock, AlertTriangle } from 'lucide-react';

export const TokenStatus: React.FC = () => {
  const { isAuthenticated, tokenRemainingTime, refreshToken } = useAuth();

  if (!isAuthenticated) {
    return null;
  }

  const formatTime = (seconds: number): string => {
    if (seconds <= 0) return '已过期';

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}小时${minutes}分钟`;
    } else if (minutes > 0) {
      return `${minutes}分钟${secs}秒`;
    } else {
      return `${secs}秒`;
    }
  };

  const getStatusColor = () => {
    if (tokenRemainingTime <= 60) return 'text-red-600';
    if (tokenRemainingTime <= 300) return 'text-yellow-600';
    return 'text-green-600';
  };

  const getStatusIcon = () => {
    if (tokenRemainingTime <= 60) return <AlertTriangle className="w-4 h-4" />;
    return <Clock className="w-4 h-4" />;
  };

  return (
    <div className="flex items-center gap-2 text-sm">
      <div className={`flex items-center gap-1 ${getStatusColor()}`}>
        {getStatusIcon()}
        <span>Token: {formatTime(tokenRemainingTime)}</span>
      </div>

      {tokenRemainingTime <= 300 && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => refreshToken()}
          className="text-xs"
        >
          <RefreshCw className="w-3 h-3 mr-1" />
          刷新
        </Button>
      )}
    </div>
  );
};