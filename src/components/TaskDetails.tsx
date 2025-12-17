import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { StatusBadge } from './StatusBadge';
import { ScrollArea } from './ui/scroll-area';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetTrigger } from './ui/sheet';
import { Separator } from './ui/separator';
import {
  RefreshCw,
  ArrowLeft,
  Play,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  Timer,
  Settings,
  Info,
  AlertCircle
} from 'lucide-react';
import { getTaskDetail, getReviewLog } from '../services/api';

const mockTaskData = {
  id: 'task-001',
  contractId: 'contract-001',
  contractTitle: '软件采购合同-A公司',
  contractType: '采购合同',
  status: 'running',
  createdAt: '2025-09-11T10:30:00Z',
  startedAt: '2025-09-11T10:32:00Z',
  finishedAt: null,
  concurrency: 3,
  autoRetry: 1,
  totalRules: 5,
  reviewingClauses: 8,
  stats: {
    total: 24,
    completed: 16,
    running: 3,
    failed: 1,
    skipped: 4
  },
  estimatedTimeRemaining: '8分钟'
};

const mockTaskLogs = [
  { id: 1, timestamp: '2025-09-11T10:30:00Z', level: 'info', message: '任务创建成功，ID: task-001' },
  { id: 2, timestamp: '2025-09-11T10:32:00Z', level: 'info', message: '开始执行审查任务' },
  { id: 3, timestamp: '2025-09-11T10:33:00Z', level: 'info', message: '第一批审查项开始处理 (3个并发)' },
  { id: 4, timestamp: '2025-09-11T10:45:00Z', level: 'info', message: '付款条款审查完成，评分: 85' },
  { id: 5, timestamp: '2025-09-11T10:48:00Z', level: 'error', message: '责任条款审查失败: AI服务超时' },
  { id: 6, timestamp: '2025-09-11T10:48:30Z', level: 'warn', message: '责任条款开始自动重试 (第1次)' },
  { id: 7, timestamp: '2025-09-11T11:02:00Z', level: 'info', message: '终止条款审查完成，评分: 92' },
  { id: 8, timestamp: '2025-09-11T11:05:00Z', level: 'info', message: '交付条款审查开始' }
];

// @deprecated 硬编码的配置已弃用，请使用后端API获取配置
// TODO: 移除此硬编码配置，应该从后端API动态获取任务配置
// 参考: getReviewRules() API 函数
const mockConfiguration_DEPRECATED = {
  rules: [
    { id: 'payment_terms_rule', name: '付款条款规则', description: '检查付款时间不超过90天', enabled: true },
    { id: 'liability_cap_rule', name: '责任上限规则', description: '验证责任上限条款设置', enabled: true },
    { id: 'termination_notice_rule', name: '终止通知规则', description: '确保终止通知期不少于30天', enabled: true },
    { id: 'confidentiality_rule', name: '保密条款规则', description: '检查保密期限和范围', enabled: true },
    { id: 'ip_ownership_rule', name: '知识产权规则', description: '明确知识产权归属', enabled: false }
  ],
  promptGroup: 'standard',
  glossaryEnabled: true
};

export function TaskDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [taskData, setTaskData] = useState<any>(null); // Will be populated from API
  const [taskLogs, setTaskLogs] = useState<any[]>([]); // Will be populated from API
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [logFilter, setLogFilter] = useState('all');

  // Fetch task detail and logs on component mount
  useEffect(() => {
    if (id) {
      fetchTaskData();
      fetchTaskLogs();
    }
  }, [id]);

  // Auto-refresh every 5 seconds when task is running
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (taskData?.status === 'running') {
      interval = setInterval(() => {
        fetchTaskData();
      }, 5000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [taskData?.status, id]);

  const fetchTaskData = async () => {
    if (!id) return;

    try {
      setError(null);
      const taskDetail = await getTaskDetail(id);

      // Map API response to component format
      const mappedTaskData = {
        id: taskDetail.taskId,
        contractId: taskDetail.contractId.toString(),
        contractTitle: taskDetail.configuration.customSettings?.contractTitle || '未命名合同',
        contractType: taskDetail.contractType,
        status: mapTaskStatus(taskDetail.status),
        createdAt: taskDetail.createdTime,
        startedAt: taskDetail.startTime,
        finishedAt: taskDetail.completedAt,
        concurrency: taskDetail.configuration.concurrency,
        autoRetry: taskDetail.configuration.retryPolicy?.maxRetries || 0,
        totalRules: taskDetail.customSelectedReviewTypes?.length || 0,
        reviewingClauses: 0, // Not available in API yet
        // Keep mock stats for now
        stats: mockTaskData.stats,
        estimatedTimeRemaining: mockTaskData.estimatedTimeRemaining,
        // Store raw data for future use
        raw: taskDetail
      };

      setTaskData(mappedTaskData);
    } catch (err) {
      console.error('Failed to fetch task detail:', err);
      setError('获取任务详情失败');
      // Use mock data as fallback
      setTaskData(mockTaskData);
    } finally {
      setLoading(false);
    }
  };

  const fetchTaskLogs = async () => {
    try {
      // Get logs without resourceType to get all logs
      const logResponse = await getReviewLog({});

      // Map log format
      const mappedLogs = logResponse.data.map((log: any, index: number) => ({
        id: index + 1,
        timestamp: log.createdTime,
        level: mapLogLevel(log.result),
        message: log.description
      }));

      setTaskLogs(mappedLogs);
    } catch (err) {
      console.error('Failed to fetch task logs:', err);
      // Use mock logs as fallback
      setTaskLogs(mockTaskLogs);
    }
  };

  // Helper function to map task status
  const mapTaskStatus = (apiStatus: string): string => {
    const statusMap: Record<string, string> = {
      'DRAFT': 'pending',
      'PENDING': 'pending',
      'RUNNING': 'running',
      'COMPLETED': 'succeeded',
      'FAILED': 'failed',
      'CANCELLED': 'failed'
    };
    return statusMap[apiStatus] || apiStatus.toLowerCase();
  };

  // Helper function to map log level
  const mapLogLevel = (result: string): string => {
    if (result.toLowerCase().includes('error') || result.toLowerCase().includes('失败')) {
      return 'error';
    }
    if (result.toLowerCase().includes('warn') || result.toLowerCase().includes('警告')) {
      return 'warn';
    }
    return 'info';
  };

  const filteredLogs = taskLogs.filter(log =>
    logFilter === 'all' || log.level === logFilter
  );

  // Show loading state
  if (loading && !taskData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-gray-400" />
          <p className="text-gray-600">加载任务详情中...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (error && !taskData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-96">
          <CardContent className="p-6 text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-lg font-medium mb-2">加载失败</h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <Button onClick={() => { fetchTaskData(); fetchTaskLogs(); }}>
              重试
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Ensure taskData exists
  if (!taskData) {
    return null;
  }

  const progressPercentage = (taskData.stats.completed / taskData.stats.total) * 100;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" onClick={() => navigate('/tasks')}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                返回任务列表
              </Button>
              <div>
                <h1 className="text-2xl font-medium">{taskData.contractTitle}</h1>
                <p className="text-gray-600 text-sm">
                  任务ID: {taskData.id} • {taskData.contractType}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" onClick={() => { fetchTaskData(); fetchTaskLogs(); }} disabled={loading}>
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                刷新
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link to={`/reports/${taskData.id}`}>
                  <FileText className="h-4 w-4 mr-2" />
                  查看报告
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="space-y-6">
          {/* Overview Card */}
          <Card>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">任务状态</span>
                    <StatusBadge status={taskData.status} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">创建时间</span>
                    <span className="font-mono text-sm">
                      {new Date(taskData.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">开始时间</span>
                    <span className="font-mono text-sm">
                      {taskData.startedAt ? new Date(taskData.startedAt).toLocaleString() : '-'}
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">并发数</span>
                    <Badge variant="outline">{taskData.concurrency} 个</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">自动重试</span>
                    <Badge variant="outline">{taskData.autoRetry} 次</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">启用规则</span>
                    <Badge variant="outline">{taskData.totalRules} 条</Badge>
                  </div>
                </div>

                <div className="space-y-3">
                  {taskData.status === 'running' && (
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">预计剩余</span>
                      <div className="flex items-center space-x-1">
                        <Timer className="h-4 w-4 text-blue-600" />
                        <span className="font-medium text-blue-600">{taskData.estimatedTimeRemaining}</span>
                      </div>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">审查条款</span>
                    <Badge variant="outline">{taskData.reviewingClauses} 个</Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Progress and Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between text-base">
                  <span>执行进度</span>
                  <span className="text-sm font-normal text-gray-600">
                    {taskData.stats.completed} / {taskData.stats.total}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm text-gray-600 mb-2">
                      <span>完成进度</span>
                      <span>{Math.round(progressPercentage)}%</span>
                    </div>
                    <Progress value={progressPercentage} className="w-full h-3" />
                  </div>
                  
                  {taskData.status === 'running' && taskData.stats.running > 0 && (
                    <div className="text-sm text-blue-600 flex items-center">
                      <div className="animate-spin rounded-full h-3 w-3 border-b border-blue-600 mr-2"></div>
                      正在处理 {taskData.stats.running} 个项目
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">统计概览</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
                    <div>
                      <div className="text-xl font-medium text-green-900">{taskData.stats.completed}</div>
                      <div className="text-green-700 text-sm">已完成</div>
                    </div>
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  </div>

                  <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <div>
                      <div className="text-xl font-medium text-blue-900">{taskData.stats.running}</div>
                      <div className="text-blue-700 text-sm">执行中</div>
                    </div>
                    <Play className="h-5 w-5 text-blue-600" />
                  </div>

                  <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200">
                    <div>
                      <div className="text-xl font-medium text-red-900">{taskData.stats.failed}</div>
                      <div className="text-red-700 text-sm">失败</div>
                    </div>
                    <XCircle className="h-5 w-5 text-red-600" />
                  </div>

                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <div>
                      <div className="text-xl font-medium text-gray-900">
                        {taskData.stats.total - taskData.stats.completed - taskData.stats.running - taskData.stats.failed}
                      </div>
                      <div className="text-gray-700 text-sm">待处理</div>
                    </div>
                    <Clock className="h-5 w-5 text-gray-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

        {/* Task Logs and Configuration */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">任务日志</CardTitle>
                  <Select value={logFilter} onValueChange={setLogFilter}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">全部</SelectItem>
                      <SelectItem value="info">信息</SelectItem>
                      <SelectItem value="warn">警告</SelectItem>
                      <SelectItem value="error">错误</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-96">
                  <div className="space-y-2 p-4">
                    {filteredLogs.map((log) => (
                      <div key={log.id} className="flex items-start space-x-3">
                        <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                          log.level === 'error' ? 'bg-red-600' :
                          log.level === 'warn' ? 'bg-yellow-600' : 'bg-blue-600'
                        }`}></div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-500 font-mono">
                              {new Date(log.timestamp).toLocaleTimeString()}
                            </span>
                            <Badge 
                              variant="outline" 
                              className={`text-xs ${
                                log.level === 'error' ? 'text-red-600' :
                                log.level === 'warn' ? 'text-yellow-600' : 'text-blue-600'
                              }`}
                            >
                              {log.level.toUpperCase()}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-900 mt-1">{log.message}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            <Sheet>
              <SheetTrigger asChild>
                <Card className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between text-base">
                      <span>配置信息</span>
                      <Settings className="h-4 w-4" />
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">启用规则:</span>
                        <span className="font-medium">{mockConfiguration_DEPRECATED.rules.filter(r => r.enabled).length} 条</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">提示词组:</span>
                        <span className="font-medium">标准模板</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">术语库:</span>
                        <span className="font-medium">{mockConfiguration_DEPRECATED.glossaryEnabled ? '已启用' : '已禁用'}</span>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 mt-3">点击查看详细配置</p>
                  </CardContent>
                </Card>
              </SheetTrigger>
              <SheetContent side="right" className="w-96">
                <SheetHeader>
                  <SheetTitle>任务配置详情（只读）</SheetTitle>
                  <SheetDescription>
                    查看审查任务的详细配置信息
                  </SheetDescription>
                </SheetHeader>
                <div className="space-y-6 mt-6">
                  <div>
                    <h4 className="font-medium mb-3">审查规则</h4>
                    <div className="space-y-2">
                      {mockConfiguration_DEPRECATED.rules.map(rule => (
                        <div key={rule.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex-1">
                            <div className="font-medium text-sm">{rule.name}</div>
                            <div className="text-gray-600 text-xs">{rule.description}</div>
                          </div>
                          <Badge variant={rule.enabled ? "default" : "outline"}>
                            {rule.enabled ? '启用' : '禁用'}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <Separator />
                  
                  <div>
                    <h4 className="font-medium mb-3">提示词设置</h4>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="font-medium text-sm">标准模板</div>
                      <div className="text-gray-600 text-xs mt-1">适用于大多数商业合同的通用审查模板</div>
                    </div>
                  </div>
                  
                  <Separator />
                  
                  <div>
                    <h4 className="font-medium mb-3">术语库设置</h4>
                    <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                      <div className="flex items-center space-x-2">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <span className="font-medium text-green-800">已启用</span>
                      </div>
                      <div className="text-green-700 text-xs mt-1">
                        包含法律条文库、行业术语库、判例参考库
                      </div>
                    </div>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </div>
  );
}