import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import {
  FileText,
  Clock,
  CheckCircle,
  AlertTriangle,
  Plus,
  Activity,
  TrendingUp,
  Calendar,
  BarChart3,
  Users,
  Zap,
  Target
} from 'lucide-react';
import { StatusBadge, RiskBadge } from './StatusBadge';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';
// API调用: 引入任务历史获取函数和系统健康状态函数
import { getTaskHistory, getSystemHealth, ServiceHealthStatus } from '../services/api';

// 定义仪表板中最近任务的接口
interface DashboardRecentTask {
  id: string;
  contractId: string;
  contractTitle: string;
  type: string;
  status: string;
  progress: number;
  createdAt: string;
  completedAt?: string;
  riskLevel?: string;
  clauseCount?: number;
}

// 定义风险分布接口
interface RiskDistribution {
  NO_RISK: number;
  LOW: number;
  MEDIUM: number;
  HIGH: number;
  CRITICAL: number;
}

// 定义仪表板数据接口
interface DashboardStats {
  totalContracts: number;
  completedTasks: number;
  pendingTasks: number;
  highRiskContracts: number;
  recentTasks: DashboardRecentTask[];
  riskDistribution: {
    critical: number;
    high: number;
    medium: number;
    low: number;
    noRisk: number;
  };
  averageDuration?: number;
  riskTrend?: number;
}

export function Dashboard() {
  // API集成: 仪表板数据状态管理
  const [dashboardData, setDashboardData] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { isAuthenticated, isGuest, canCreateTask } = useAuth();

  // 系统状态管理
  const [systemServices, setSystemServices] = useState<ServiceHealthStatus[]>([]);
  const [systemStatusLoading, setSystemStatusLoading] = useState(true);
  const [lastUpdateTime, setLastUpdateTime] = useState<string>('');

  // 处理创建任务按钮点击
  const handleCreateTask = () => {
    if (!canCreateTask) {
      toast.error('当前用户无权限操作，请联系管理员', {
        position: 'top-right',
        duration: 3000,
      });
      return;
    }
    navigate('/contracts/new');
  };

  // 状态翻译函数
  const translateStatus = (status: string): { text: string; color: string; bgColor: string } => {
    switch (status) {
      case 'HEALTHY':
        return { text: '正常', color: 'text-green-600', bgColor: 'bg-green-500' };
      case 'AVAILABLE':
        return { text: '可用', color: 'text-blue-600', bgColor: 'bg-blue-500' };
      case 'DANGER':
        return { text: '危险', color: 'text-red-600', bgColor: 'bg-red-500' };
      case 'UNAVAILABLE':
        return { text: '不可用', color: 'text-gray-600', bgColor: 'bg-gray-500' };
      default:
        return { text: '未知', color: 'text-gray-600', bgColor: 'bg-gray-500' };
    }
  };

  // 服务名称翻译
  const translateServiceName = (serviceName: string): string => {
    const serviceMap: Record<string, string> = {
      'contract-ai-service': 'AI审查服务',
      'contract-gateway': '网关服务',
      'contract-file-storage-service': '文件存储服务',
      'contract-review-engine': '审查引擎',
      'contract-management-service': '合同管理服务'
    };
    return serviceMap[serviceName] || serviceName;
  };

  // 获取系统健康状态的函数
  const fetchSystemHealth = async () => {
    try {
      const healthData = await getSystemHealth();
      // 确保 data 存在且是数组
      if (healthData && healthData.data && Array.isArray(healthData.data)) {
        setSystemServices(healthData.data);
        setLastUpdateTime(healthData.updateTime || new Date().toISOString());
      } else {
        console.warn('系统健康状态数据格式异常:', healthData);
        setSystemServices([]);
      }
    } catch (error) {
      console.error('获取系统健康状态失败:', error);
      // 设置错误状态，显示无法获取系统状态
      setSystemServices([]);
    } finally {
      setSystemStatusLoading(false);
    }
  };

  // 刷新系统状态的函数
  const refreshSystemStatus = async () => {
    setSystemStatusLoading(true);
    await fetchSystemHealth();
  };

  // API调用: 组件挂载时获取任务历史数据（包含统计数据）
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // 使用任务历史API获取全量数据（包含统计数据和最近任务）
        const taskHistoryData = await getTaskHistory({
          pageNum: 0, // pageNum从0开始
          pageSize: 100, // 获取更多数据用于统计
          sort: 'createdTime',
          direction: 'desc'
        });

        // 从API响应中提取统计数据
        const stats = taskHistoryData.statistics;
        if (!stats) {
          throw new Error('API响应中缺少统计数据');
        }

        // 转换风险分布数据格式
        const riskDistribution = {
          critical: stats.riskDistribution?.CRITICAL || 0,
          high: stats.riskDistribution?.HIGH || 0,
          medium: stats.riskDistribution?.MEDIUM || 0,
          low: stats.riskDistribution?.LOW || 0,
          noRisk: stats.riskDistribution?.NO_RISK || 0,
        };

        // 格式化平均处理时间（从毫秒转换为分钟）
        const averageDurationMinutes = stats.averageDuration ?
          Math.round(stats.averageDuration / 60000) : 0;

        // 构建仪表板数据
        const dashboardStats: DashboardStats = {
          totalContracts: stats.totalTasks || 0,
          completedTasks: stats.completedTasks || 0,
          pendingTasks: stats.runningTasks || 0,
          highRiskContracts: stats.riskDistribution?.CRITICAL || 0,
          // 只取最近2个任务用于显示
          recentTasks: taskHistoryData.tasks.slice(0, 2).map(task => ({
            id: task.taskId,
            contractId: task.contractId.toString(),
            contractTitle: task.taskName,
            type: task.contractType,
            status: task.status.toLowerCase(),
            progress: task.progressDetail?.progress || 0,
            createdAt: task.createdTime,
            completedAt: task.completedAt,
            riskLevel: 'medium', // API暂未在单个任务中返回风险等级
            clauseCount: 0 // API暂未返回条款数量
          })),
          riskDistribution,
          averageDuration: averageDurationMinutes,
          riskTrend: stats.riskTrend
        };

        setDashboardData(dashboardStats);
      } catch (error) {
        console.error('获取仪表板数据失败:', error);
        // TODO: 在生产环境中应该显示错误提示
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
    fetchSystemHealth();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600">加载仪表板数据...</p>
        </div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p className="text-gray-600">加载仪表板数据失败</p>
          <Button 
            onClick={() => window.location.reload()} 
            className="mt-4"
          >
            重试
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-medium text-gray-900">智能合同审查平台</h1>
            <p className="text-gray-600 mt-1">高效、准确、智能的合同风险识别与分析</p>
          </div>
          <Button 
            size="lg"
            onClick={handleCreateTask}
            disabled={!canCreateTask}
          >
            <Plus className="h-4 w-4 mr-2" />
            创建审查任务
          </Button>
        </div>

        {/* Statistics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">累计处理合同</p>
                  <p className="text-2xl font-medium text-gray-900 mt-1">{dashboardData.totalContracts}</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <FileText className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">完成任务</p>
                  <p className="text-2xl font-medium text-gray-900 mt-1">{dashboardData.completedTasks}</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">执行中任务</p>
                  <p className="text-2xl font-medium text-gray-900 mt-1">{dashboardData.pendingTasks}</p>
                </div>
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                  <Activity className="h-6 w-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">平均处理时间</p>
                  <p className="text-2xl font-medium text-gray-900 mt-1">{dashboardData.averageDuration || 0}分钟</p>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Clock className="h-6 w-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Tasks */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>最近任务</CardTitle>
                  <Button variant="outline" size="sm" asChild>
                    <Link to="/tasks">查看全部</Link>
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* API数据: 使用从API获取的最近任务数据 */}
                {dashboardData.recentTasks.map((task) => (
                  <div key={task.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h4 className="font-medium text-gray-900">{task.contractTitle}</h4>
                        <div className="flex items-center space-x-2 mt-1">
                          <Badge variant="outline" className="text-xs">{task.type}</Badge>
                          <span className="text-gray-500 text-sm">
                            {new Date(task.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <StatusBadge status={task.status} />
                        {task.riskLevel && (
                          <div className="mt-1">
                            <RiskBadge riskLevel={task.riskLevel} />
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">
                          进度: {task.clauseCount || 0} 条款
                        </span>
                        <span className="font-medium">{task.progress}%</span>
                      </div>
                      <Progress value={task.progress} className="w-full h-2" />
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <div className="text-sm text-gray-500">
                        {task.completedAt ? (
                          <span>完成时间: {new Date(task.completedAt).toLocaleString()}</span>
                        ) : task.status === 'processing' ? (
                          <span className="text-blue-600">正在执行中...</span>
                        ) : task.status === 'failed' ? (
                          <span className="text-red-600">执行失败</span>
                        ) : (
                          <span>等待执行</span>
                        )}
                      </div>
                      <div className="flex space-x-2">
                        <Button variant="ghost" size="sm" asChild>
                          <Link to={`/tasks/${task.id}`}>查看详情</Link>
                        </Button>
                        {task.status === 'completed' && (
                          <Button variant="ghost" size="sm" asChild>
                            <Link to={`/reports/${task.id}`}>查看报告</Link>
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Risk Analysis & Quick Actions */}
          <div className="space-y-6">
            {/* Risk Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BarChart3 className="h-4 w-4 mr-2" />
                  风险分布
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-red-700 rounded-full"></div>
                      <span className="text-sm">严重风险</span>
                    </div>
                    <span className="font-medium">{dashboardData.riskDistribution.critical}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                      <span className="text-sm">高风险</span>
                    </div>
                    <span className="font-medium">{dashboardData.riskDistribution.high}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                      <span className="text-sm">中风险</span>
                    </div>
                    <span className="font-medium">{dashboardData.riskDistribution.medium}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      <span className="text-sm">低风险</span>
                    </div>
                    <span className="font-medium">{dashboardData.riskDistribution.low}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                      <span className="text-sm">无风险</span>
                    </div>
                    <span className="font-medium">{dashboardData.riskDistribution.noRisk}</span>
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <div className="text-sm text-gray-600 mb-2">风险趋势</div>
                  <div className="flex items-center space-x-2 text-sm">
                    {dashboardData.riskTrend ? (
                      <>
                        <TrendingUp className={`h-4 w-4 ${dashboardData.riskTrend > 0 ? 'text-red-600' : 'text-green-600'}`} />
                        <span className={dashboardData.riskTrend > 0 ? 'text-red-600' : 'text-green-600'}>
                          较上月{dashboardData.riskTrend > 0 ? '上升' : '降低'} {Math.abs(dashboardData.riskTrend)}%
                        </span>
                      </>
                    ) : (
                      <span className="text-gray-500">暂无趋势数据</span>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Zap className="h-4 w-4 mr-2" />
                  快速操作
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  className="w-full justify-start" 
                  variant="outline"
                  onClick={handleCreateTask}
                  disabled={!canCreateTask}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  创建新任务
                </Button>
                
                <Button asChild className="w-full justify-start" variant="outline">
                  <Link to="/tasks?status=running">
                    <Activity className="h-4 w-4 mr-2" />
                    查看执行中任务
                  </Link>
                </Button>
                
                <Button asChild className="w-full justify-start" variant="outline">
                  <Link to="/tasks?status=failed">
                    <AlertTriangle className="h-4 w-4 mr-2" />
                    处理失败任务
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {/* System Status */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center">
                    <Target className="h-4 w-4 mr-2" />
                    系统状态
                  </CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={refreshSystemStatus}
                    disabled={systemStatusLoading}
                  >
                    <Activity className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {systemStatusLoading ? (
                  <div className="flex items-center justify-center py-4">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-900 mr-2"></div>
                    <span className="text-sm text-gray-600">加载中...</span>
                  </div>
                ) : systemServices.length > 0 ? (
                  systemServices.map((service) => {
                    const statusInfo = translateStatus(service.status);
                    return (
                      <div key={service.serviceName} className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">{translateServiceName(service.serviceName)}</span>
                        <div className="flex items-center space-x-2">
                          <div className={`w-2 h-2 ${statusInfo.bgColor} rounded-full`}></div>
                          <span className={`text-sm ${statusInfo.color}`}>{statusInfo.text}</span>
                          <span className="text-xs text-gray-500">
                            ({service.healthyCount}/{service.totalInstance})
                          </span>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-sm text-gray-500 py-2">无法获取系统状态</div>
                )}

                <div className="pt-3 border-t">
                  <div className="text-xs text-gray-500">
                    上次更新: {lastUpdateTime ? new Date(lastUpdateTime).toLocaleString() : '未知'}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}