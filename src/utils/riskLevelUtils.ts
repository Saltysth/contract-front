/**
 * 风险等级工具函数
 * 用于处理后端RiskLevel枚举与前端展示的转换
 */

import { RiskLevel } from '../services/api';

/**
 * 风险等级颜色映射
 * 根据后端RiskLevel枚举定义
 */
export const getRiskBadgeColor = (level: RiskLevel | string): string => {
  const upperLevel = typeof level === 'string' ? level.toUpperCase() : level;
  
  switch (upperLevel) {
    case 'CRITICAL':
      return 'bg-red-100 text-red-800 border-red-200'; // #dc3545
    case 'HIGH':
      return 'bg-orange-100 text-orange-800 border-orange-200'; // #fd7e14
    case 'MEDIUM':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200'; // #ffc107
    case 'LOW':
      return 'bg-blue-100 text-blue-800 border-blue-200'; // #17a2b8
    case 'NO_RISK':
      return 'bg-green-100 text-green-800 border-green-200'; // #28a745
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

/**
 * 风险等级中文标签
 */
export const getRiskLabel = (level: RiskLevel | string): string => {
  const upperLevel = typeof level === 'string' ? level.toUpperCase() : level;
  
  switch (upperLevel) {
    case 'CRITICAL':
      return '严重风险';
    case 'HIGH':
      return '高风险';
    case 'MEDIUM':
      return '中等风险';
    case 'LOW':
      return '低风险';
    case 'NO_RISK':
      return '无风险';
    default:
      return '未知';
  }
};

/**
 * Finding类型颜色映射
 */
export const getFindingTypeColor = (type: string): string => {
  switch (type) {
    case 'risk':
      return 'text-red-600 border-red-200';
    case 'warning':
      return 'text-yellow-600 border-yellow-200';
    case 'info':
      return 'text-blue-600 border-blue-200';
    case 'suggestion':
      return 'text-green-600 border-green-200';
    default:
      return 'text-gray-600 border-gray-200';
  }
};

/**
 * Finding类型中文标签
 */
export const getFindingTypeLabel = (type: string): string => {
  switch (type) {
    case 'risk':
      return '风险';
    case 'warning':
      return '警告';
    case 'info':
      return '信息';
    case 'suggestion':
      return '建议';
    default:
      return '未知';
  }
};

/**
 * Evidence类型中文标签
 */
export const getEvidenceTypeLabel = (type: string): string => {
  switch (type) {
    case 'rule':
      return '系统规则';
    case 'analysis':
      return 'AI分析';
    case 'benchmark':
      return '基准数据';
    case 'knowledge':
      return '知识库';
    default:
      return '其他';
  }
};

/**
 * 风险等级排序权重
 */
export const getRiskWeight = (level: RiskLevel | string): number => {
  const upperLevel = typeof level === 'string' ? level.toUpperCase() : level;
  
  switch (upperLevel) {
    case 'CRITICAL':
      return 5;
    case 'HIGH':
      return 4;
    case 'MEDIUM':
      return 3;
    case 'LOW':
      return 2;
    case 'NO_RISK':
      return 1;
    default:
      return 0;
  }
};
