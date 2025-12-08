import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { StatusBadge } from './StatusBadge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Checkbox } from './ui/checkbox';
import { Separator } from './ui/separator';
import { ScrollArea } from './ui/scroll-area';
import { 
  RefreshCw, 
  ArrowLeft, 
  Play, 
  FileText, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  Search,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Settings,
  Timer,
  Target
} from 'lucide-react';

const mockTaskData = {
  id: 'task-001',
  contractId: 'contract-001',
  contractTitle: '软件采购合同-A公司',
  contractType: '采购合同',
  status: 'running' as const,
  createdAt: '2025-09-11T10:30:00Z',
  startedAt: '2025-09-11T10:32:00Z',
  finishedAt: null,
  concurrency: 3,
  autoRetry: 1,
  totalRules: 5,
  reviewingClauses: 8,
  businessTags: ['软件采购', '技术服务', '年度合同'],
  stats: {
    total: 24,
    completed: 16,
    running: 3,
    failed: 1,
    skipped: 4
  },
  estimatedTimeRemaining: '8分钟'
};

const mockReviewItems = [
  {
    id: 'item-001',
    clauseTitle: '付款条款 - 第3条',
    kind: 'payment',
    status: 'succeeded' as const,
    duration: 45000,
    score: 85,
    retryCount: 0,
    riskLevel: 'medium' as const
  },
  {
    id: 'item-002',
    clauseTitle: '交付条款 - 第5条',
    kind: 'delivery',
    status: 'running' as const,
    duration: null,
    score: null,
    retryCount: 0,
    riskLevel: null
  },
  {
    id: 'item-003',
    clauseTitle: '责任条款 - 第8条',
    kind: 'liability',
    status: 'failed' as const,
    duration: 12000,
    score: null,
    retryCount: 1,
    riskLevel: null,
    lastError: 'AI服务超时，网络连接不稳定'
  }
];

const mockTaskLogs = [
  { id: 1, timestamp: '2025-09-11T10:30:00Z', level: 'info', message: '任务创建成功，ID: task-001' },
  { id: 2, timestamp: '2025-09-11T10:32:00Z', level: 'info', message: '开始执行审查任务' },
  { id: 3, timestamp: '2025-09-11T10:45:00Z', level: 'info', message: '付款条款审查完成，评分: 85' },
  { id: 4, timestamp: '2025-09-11T10:48:00Z', level: 'error', message: '责任条款审查失败: AI服务超时' }
];

export function TaskDetailsSimple() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredItems = mockReviewItems.filter(item => {
    const matchesSearch = item.clauseTitle.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const progressPercentage = (mockTaskData.stats.completed / mockTaskData.stats.total) * 100;

  const handleRetryFailed = async () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 1000);
  };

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
                <h1 className="text-2xl font-medium">{mockTaskData.contractTitle}</h1>
                <p className="text-gray-600 text-sm">
                  任务ID: {mockTaskData.id} • {mockTaskData.contractType}
                </p>
                {mockTaskData.businessTags && mockTaskData.businessTags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {mockTaskData.businessTags.map((tag, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" onClick={() => setLoading(!loading)} disabled={loading}>
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                刷新
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link to={`/reports/${mockTaskData.id}`}>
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
                    <StatusBadge status={mockTaskData.status} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">创建时间</span>
                    <span className="font-mono text-sm">
                      {new Date(mockTaskData.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">开始时间</span>
                    <span className="font-mono text-sm">
                      {mockTaskData.startedAt ? new Date(mockTaskData.startedAt).toLocaleString() : '-'}
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">并发数</span>
                    <Badge variant="outline">{mockTaskData.concurrency} 个</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">自动重试</span>
                    <Badge variant="outline">{mockTaskData.autoRetry} 次</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">启用规则</span>
                    <Badge variant="outline">{mockTaskData.totalRules} 条</Badge>
                  </div>
                </div>

                <div className="space-y-3">
                  {mockTaskData.status === 'running' && (
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">预计剩余</span>
                      <div className="flex items-center space-x-1">
                        <Timer className="h-4 w-4 text-blue-600" />
                        <span className="font-medium text-blue-600">{mockTaskData.estimatedTimeRemaining}</span>
                      </div>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">审查条款</span>
                    <Badge variant="outline">{mockTaskData.reviewingClauses} 个</Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Progress and Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">执行进度</CardTitle>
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
                  
                  {mockTaskData.status === 'running' && mockTaskData.stats.running > 0 && (
                    <div className="text-sm text-blue-600 flex items-center">
                      <div className="animate-spin rounded-full h-3 w-3 border-b border-blue-600 mr-2"></div>
                      正在处理 {mockTaskData.stats.running} 个项目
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
                  <button
                    onClick={() => setStatusFilter('succeeded')}
                    className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200 hover:bg-green-100 transition-colors"
                  >
                    <div>
                      <div className="text-xl font-medium text-green-900">{mockTaskData.stats.completed}</div>
                      <div className="text-green-700 text-sm">已完成</div>
                    </div>
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  </button>
                  
                  <button
                    onClick={() => setStatusFilter('running')}
                    className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200 hover:bg-blue-100 transition-colors"
                  >
                    <div>
                      <div className="text-xl font-medium text-blue-900">{mockTaskData.stats.running}</div>
                      <div className="text-blue-700 text-sm">执行中</div>
                    </div>
                    <Play className="h-5 w-5 text-blue-600" />
                  </button>
                  
                  <button
                    onClick={() => setStatusFilter('failed')}
                    className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200 hover:bg-red-100 transition-colors"
                  >
                    <div>
                      <div className="text-xl font-medium text-red-900">{mockTaskData.stats.failed}</div>
                      <div className="text-red-700 text-sm">失败</div>
                    </div>
                    <XCircle className="h-5 w-5 text-red-600" />
                  </button>
                  
                  <button
                    onClick={() => setStatusFilter('pending')}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors"
                  >
                    <div>
                      <div className="text-xl font-medium text-gray-900">
                        {mockTaskData.stats.total - mockTaskData.stats.completed - mockTaskData.stats.running - mockTaskData.stats.failed}
                      </div>
                      <div className="text-gray-700 text-sm">待处理</div>
                    </div>
                    <Clock className="h-5 w-5 text-gray-600" />
                  </button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Review Items Table */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">审查项列表</CardTitle>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleRetryFailed}
                    disabled={loading}
                  >
                    <RotateCcw className="h-4 w-4 mr-2" />
                    重试失败项
                  </Button>
                </div>
              </div>
              
              {/* Filters */}
              <div className="flex items-center space-x-4">
                <div className="flex-1 max-w-sm">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="搜索条款标题..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部状态</SelectItem>
                    <SelectItem value="pending">待处理</SelectItem>
                    <SelectItem value="running">执行中</SelectItem>
                    <SelectItem value="succeeded">已完成</SelectItem>
                    <SelectItem value="failed">失败</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>条款标题</TableHead>
                      <TableHead>类型</TableHead>
                      <TableHead>状态</TableHead>
                      <TableHead>耗时</TableHead>
                      <TableHead>评分</TableHead>
                      <TableHead>重试次数</TableHead>
                      <TableHead>操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredItems.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <div className="font-medium">{item.clauseTitle}</div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{item.kind}</Badge>
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={item.status} />
                        </TableCell>
                        <TableCell>
                          {item.duration ? `${Math.round(item.duration / 1000)}s` : '-'}
                        </TableCell>
                        <TableCell>
                          {item.score ? (
                            <div className="flex items-center space-x-2">
                              <span className="font-medium">{item.score}</span>
                              {item.riskLevel && (
                                <Badge 
                                  variant="outline" 
                                  className={
                                    item.riskLevel === 'high' ? 'text-red-600 border-red-200' :
                                    item.riskLevel === 'medium' ? 'text-yellow-600 border-yellow-200' :
                                    'text-green-600 border-green-200'
                                  }
                                >
                                  {item.riskLevel === 'high' ? '高风险' : 
                                   item.riskLevel === 'medium' ? '中风险' : '低风险'}
                                </Badge>
                              )}
                            </div>
                          ) : '-'}
                        </TableCell>
                        <TableCell>
                          {item.retryCount > 0 ? (
                            <Badge variant="outline" className="text-yellow-600">
                              {item.retryCount}次
                            </Badge>
                          ) : '0次'}
                        </TableCell>
                        <TableCell>
                          {item.status === 'failed' && (
                            <Button variant="ghost" size="sm">
                              <RotateCcw className="h-4 w-4" />
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* Task Logs */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">任务日志</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-64">
                <div className="space-y-2 p-4">
                  {mockTaskLogs.map((log) => (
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
        </div>
      </div>
    </div>
  );
}