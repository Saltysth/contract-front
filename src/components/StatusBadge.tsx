import React from 'react';
import { Badge } from './ui/badge';

interface StatusBadgeProps {
  status: 'pending' | 'running' | 'partial' | 'succeeded' | 'failed' | 'processing' | 'completed' | 'retrying' | 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED' | '待执行' | '执行中' | '已完成' | '执行失败' | '已取消' | string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const variants = {
    pending: {
      label: '待开始',
      className: 'bg-gray-100 text-gray-800 border-gray-300'
    },
    running: {
      label: '执行中',
      className: 'bg-blue-100 text-blue-800 border-blue-300'
    },
    processing: {
      label: '执行中',
      className: 'bg-blue-100 text-blue-800 border-blue-300'
    },
    partial: {
      label: '部分完成',
      className: 'bg-orange-100 text-orange-800 border-orange-300'
    },
    succeeded: {
      label: '已完成',
      className: 'bg-green-100 text-green-800 border-green-300'
    },
    completed: {
      label: '已完成',
      className: 'bg-green-100 text-green-800 border-green-300'
    },
    failed: {
      label: '失败',
      className: 'bg-red-100 text-red-800 border-red-300'
    },
    retrying: {
      label: '重试中',
      className: 'bg-yellow-100 text-yellow-800 border-yellow-300'
    },
    // 新增大写状态值支持
    PENDING: {
      label: '待开始',
      className: 'bg-gray-100 text-gray-800 border-gray-300'
    },
    RUNNING: {
      label: '执行中',
      className: 'bg-blue-100 text-blue-800 border-blue-300'
    },
    COMPLETED: {
      label: '已完成',
      className: 'bg-green-100 text-green-800 border-green-300'
    },
    FAILED: {
      label: '失败',
      className: 'bg-red-100 text-red-800 border-red-300'
    },
    // 中文状态支持
    '待执行': {
      label: '待执行',
      className: 'bg-gray-100 text-gray-800 border-gray-300'
    },
    '执行中': {
      label: '执行中',
      className: 'bg-blue-100 text-blue-800 border-blue-300'
    },
    '已完成': {
      label: '已完成',
      className: 'bg-green-100 text-green-800 border-green-300'
    },
    '执行失败': {
      label: '执行失败',
      className: 'bg-red-100 text-red-800 border-red-300'
    },
    '已取消': {
      label: '已取消',
      className: 'bg-gray-100 text-gray-800 border-gray-300'
    },
    // 英文状态支持（API实际返回的状态）
    'PENDING': {
      label: '待执行',
      className: 'bg-gray-100 text-gray-800 border-gray-300'
    },
    'RUNNING': {
      label: '执行中',
      className: 'bg-blue-100 text-blue-800 border-blue-300'
    },
    'COMPLETED': {
      label: '已完成',
      className: 'bg-green-100 text-green-800 border-green-300'
    },
    'FAILED': {
      label: '执行失败',
      className: 'bg-red-100 text-red-800 border-red-300'
    },
    'CANCELLED': {
      label: '已取消',
      className: 'bg-gray-100 text-gray-800 border-gray-300'
    }
  };

  const config = variants[status as keyof typeof variants];
  
  // 如果状态未定义，显示默认状态
  if (!config) {
    return (
      <Badge 
        variant="outline" 
        className={`bg-gray-100 text-gray-800 border-gray-300 ${className || ''}`}
      >
        未知状态
      </Badge>
    );
  }
  
  return (
    <Badge 
      variant="outline" 
      className={`${config.className} ${className || ''}`}
    >
      {config.label}
    </Badge>
  );
}

interface RiskBadgeProps {
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  className?: string;
}

export function RiskBadge({ riskLevel, className }: RiskBadgeProps) {
  const variants = {
    low: { 
      label: '低风险', 
      className: 'bg-green-100 text-green-800 border-green-300' 
    },
    medium: { 
      label: '中风险', 
      className: 'bg-yellow-100 text-yellow-800 border-yellow-300' 
    },
    high: { 
      label: '高风险', 
      className: 'bg-red-100 text-red-800 border-red-300' 
    },
    critical: { 
      label: '严重风险', 
      className: 'bg-red-200 text-red-900 border-red-400' 
    }
  };
  
  const config = variants[riskLevel];
  
  return (
    <Badge 
      variant="outline" 
      className={`${config.className} ${className || ''}`}
    >
      {config.label}
    </Badge>
  );
}