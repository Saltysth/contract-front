import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { StatusBadge } from './StatusBadge';
import { ScrollArea } from './ui/scroll-area';
import {
  RefreshCw,
  ArrowLeft,
  FileText,
  AlertCircle
} from 'lucide-react';
import { getTaskDetail, getClauseExtractionLog, TaskDetailResponse, OperationLogDTO } from '../services/api';
import { BUSINESS_CONSTANTS } from '../config';

// 合同类型映射
const CONTRACT_TYPE_LABELS: Record<string, string> = {
  SALES: '销售合同',
  PURCHASE: '采购合同',
  LEASE: '租赁合同',
  SERVICE: '服务合同',
  EMPLOYMENT: '雇佣合同',
  PARTNERSHIP: '合作合同',
  CONFIDENTIALITY: '保密协议',
  OTHER: '其他合同'
};

export function TaskDetailsSimple() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [taskData, setTaskData] = useState<TaskDetailResponse | null>(null);
  const [taskLogs, setTaskLogs] = useState<OperationLogDTO[]>([]);
  const [error, setError] = useState<string | null>(null);

  // 加载任务详情
  const loadTaskDetail = async () => {
    if (!id) return;
    
    try {
      setLoading(true);
      setError(null);
      
      // 先获取任务详情
      const taskDetail = await getTaskDetail(id);
      console.log('任务详情:', taskDetail);
      setTaskData(taskDetail);
      
      // 使用 contractId 获取操作日志
      try {
        const logsResponse = await getClauseExtractionLog({ 
          contractId: taskDetail.contractId,
          includeResourceType: false 
        });
        console.log('日志接口返回:', logsResponse);
        // HTTP 拦截器已经自动提取了 data 字段，所以 logsResponse 直接就是数组
        const logs = Array.isArray(logsResponse) ? logsResponse : (logsResponse.data || []);
        console.log('日志数据:', logs);
        console.log('日志数据长度:', logs.length);
        setTaskLogs(logs);
      } catch (logError) {
        console.warn('获取操作日志失败:', logError);
        setTaskLogs([]);
      }
    } catch (err) {
      console.error('加载任务详情失败:', err);
      setError('加载任务详情失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  // 刷新数据
  const handleRefresh = async () => {
    setRefreshing(true);
    await loadTaskDetail();
    setRefreshing(false);
  };

  useEffect(() => {
    loadTaskDetail();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600">加载任务详情...</p>
        </div>
      </div>
    );
  }

  if (error || !taskData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">加载失败</h3>
          <p className="text-gray-600 mb-4">{error || '未找到任务详情'}</p>
          <Button onClick={() => navigate('/tasks')}>返回任务列表</Button>
        </div>
      </div>
    );
  }

  const progressPercentage = taskData.progressDetail?.progress || 0;
  const contractTypeLabel = CONTRACT_TYPE_LABELS[taskData.contractType] || taskData.contractType;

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
                <h1 className="text-2xl font-medium">
                  {taskData.configuration.customSettings?.contractTitle || taskData.taskName}
                </h1>
                <p className="text-gray-600 text-sm">
                  任务ID: {taskData.taskId} • {contractTypeLabel}
                </p>
                {taskData.businessTags && taskData.businessTags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {taskData.businessTags.map((tag, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleRefresh} 
                disabled={refreshing}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                刷新
              </Button>
              {taskData.status === 'COMPLETED' && (
                <Button variant="outline" size="sm" asChild>
                  <Link to={`/reports/${taskData.taskId}`}>
                    <FileText className="h-4 w-4 mr-2" />
                    查看报告
                  </Link>
                </Button>
              )}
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
                      {taskData.createdTime}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">开始时间</span>
                    <span className="font-mono text-sm">
                      {taskData.startTime || '-'}
                    </span>
                  </div>
                  {taskData.completedAt && (
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">完成时间</span>
                      <span className="font-mono text-sm">
                        {taskData.completedAt}
                      </span>
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">并发数</span>
                    <Badge variant="outline">{taskData.configuration.concurrency} 个</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">自动重试</span>
                    <Badge variant="outline">{taskData.configuration.retryPolicy.maxRetries} 次</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">启用规则</span>
                    <Badge variant="outline">{taskData.customSelectedReviewTypes?.length || 0} 条</Badge>
                  </div>
                </div>

                <div className="space-y-3">
                  {taskData.progressDetail && (
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">当前阶段</span>
                      <Badge variant="outline">{taskData.progressDetail.currentStage}</Badge>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">审查类型</span>
                    <Badge variant="outline">{taskData.reviewType}</Badge>
                  </div>
                  {taskData.industry && (
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">行业</span>
                      <Badge variant="outline">{taskData.industry}</Badge>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Progress Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">执行进度</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm text-gray-600 mb-2">
                    <span>完成进度</span>
                    <span>{progressPercentage}%</span>
                  </div>
                  <Progress value={progressPercentage} className="w-full h-3" />
                </div>
                
                {taskData.status === 'RUNNING' && (
                  <div className="text-sm text-blue-600 flex items-center">
                    <div className="animate-spin rounded-full h-3 w-3 border-b border-blue-600 mr-2"></div>
                    任务执行中...
                  </div>
                )}

                {taskData.errorMessage && (
                  <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <div className="flex items-start space-x-2">
                      <AlertCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-red-900">错误信息</p>
                        <p className="text-sm text-red-700 mt-1">{taskData.errorMessage}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Task Logs */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">操作日志</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-64">
                <div className="space-y-2 p-4">
                  {taskLogs.length > 0 ? (
                    taskLogs.map((log, index) => (
                      <div key={index} className="flex items-start space-x-3">
                        <div className="w-2 h-2 rounded-full mt-2 flex-shrink-0 bg-blue-600"></div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-500 font-mono">
                              {log.createdTime}
                            </span>
                            <div className="flex items-center gap-2">
                              {log.executionTimeMs !== undefined && (
                                <Badge variant="secondary" className="text-xs">
                                  {log.executionTimeMs}ms
                                </Badge>
                              )}
                              {log.resourceType && (
                                <Badge variant="outline" className="text-xs">
                                  {log.resourceType}
                                </Badge>
                              )}
                            </div>
                          </div>
                          <p className="text-sm text-gray-900 mt-1 font-medium">{log.description}</p>
                          {log.result && (
                            <p className="text-sm text-gray-600 mt-1">{log.result}</p>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      暂无操作日志
                    </div>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}