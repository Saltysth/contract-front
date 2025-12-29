import React, { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from './ui/alert-dialog';
import { StatusBadge, RiskBadge } from './StatusBadge';
import {
  Search,
  Filter,
  Eye,
  FileText,
  Plus,
  Clock,
  Calendar,
  AlertTriangle,
  Edit,
  Trash2
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';
// API调用: 引入任务管理相关API函数
import {
  getTasks,
  Task,
  getContractTypesForTaskList,
  getTaskStatuses,
  getTaskHistory,
  deleteReviewTask,
  ContractTypeResponse,
  TaskStatusResponse,
  TaskHistoryResponse,
  TaskHistoryItem
} from '../services/api';
// 引入配置常量
import { BUSINESS_CONSTANTS } from '../config';

export function TaskList() {
  const navigate = useNavigate();
  const { user, isAuthenticated, isGuest, canCreateTask } = useAuth();

  // 权限检查 - 编辑和删除需要管理员权限
  const canEditTask = isAuthenticated && !isGuest && (
    user?.permissions?.includes('task:edit') ||
    user?.roles?.some(r => r.toUpperCase() === 'ADMIN') ||
    user?.role?.toUpperCase() === 'ADMIN'
  );
  const canDeleteTask = isAuthenticated && !isGuest && (
    user?.permissions?.includes('task:delete') ||
    user?.roles?.some(r => r.toUpperCase() === 'ADMIN') ||
    user?.role?.toUpperCase() === 'ADMIN'
  );

  // API集成: 任务列表状态管理
  const [tasks, setTasks] = useState<TaskHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(''); // 输入框的值
  const [searchKeyword, setSearchKeyword] = useState(''); // 实际用于搜索的关键字
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [searchParams] = useSearchParams();

  // 新增：合同类型和任务状态数据
  const [contractTypes, setContractTypes] = useState<string[]>([]);
  const [taskStatuses, setTaskStatuses] = useState<Array<{ value: string; label: string; description?: string }>>([]);
  const [contractTypesLoading, setContractTypesLoading] = useState(false);
  const [taskStatusesLoading, setTaskStatusesLoading] = useState(false);
  const [apiAverageDuration, setApiAverageDuration] = useState<number>(0);
  const [contractTypeMapping, setContractTypeMapping] = useState<Array<{ value: string; label: string }>>([]);

  // API调用: 组件挂载时获取合同类型、任务状态和任务历史
  useEffect(() => {
    const initializeData = async () => {
      try {
        setLoading(true);

        // 从URL参数获取过滤条件
        const status = searchParams.get('status');
        const contractType = searchParams.get('contractType');
        if (status && status !== 'all') {
          setStatusFilter(status);
        }
        if (contractType && contractType !== 'all') {
          setTypeFilter(contractType);
        }

        // 并行调用三个API
        const [contractTypesResponse, taskStatusesResponse, taskHistoryResponse] = await Promise.all([
          getContractTypesForTaskList(),
          getTaskStatuses(),
          getTaskHistory({
            pageNum: 0,
            pageSize: 50,
            taskStatus: status && status !== 'all' ? status : undefined,
            contractType: contractType && contractType !== 'all' ? contractType : undefined,
            sort: 'createdTime',
            direction: 'desc'
          })
        ]);

        // 设置合同类型数据 - 使用后端定义的枚举值
        const contractTypeMapping = [
          { value: BUSINESS_CONSTANTS.CONTRACT_REVIEW_TYPES.FULL_REVIEW, label: BUSINESS_CONSTANTS.CONTRACT_REVIEW_TYPE_LABELS.FULL_REVIEW },
          { value: BUSINESS_CONSTANTS.CONTRACT_REVIEW_TYPES.PARTIAL_REVIEW, label: BUSINESS_CONSTANTS.CONTRACT_REVIEW_TYPE_LABELS.PARTIAL_REVIEW },
          { value: BUSINESS_CONSTANTS.CONTRACT_REVIEW_TYPES.CUSTOM_REVIEW, label: BUSINESS_CONSTANTS.CONTRACT_REVIEW_TYPE_LABELS.CUSTOM_REVIEW }
        ];
        // 提取值用于筛选
        const contractTypes = Object.values(BUSINESS_CONSTANTS.CONTRACT_REVIEW_TYPES);
        setContractTypes(contractTypes);
        setContractTypeMapping(contractTypeMapping);

        // 设置任务状态数据 - 使用英文状态值，中文显示
        // 任务实际状态（英文）到中文显示的映射
        const statusMapping = [
          { value: 'PENDING', label: '待执行' },
          { value: 'RUNNING', label: '执行中' },
          { value: 'COMPLETED', label: '已完成' },
          { value: 'FAILED', label: '执行失败' },
          { value: 'CANCELLED', label: '已取消' }
        ];
        setTaskStatuses(statusMapping);

        // 设置任务历史数据 - 转换API响应为组件需要的格式
        if (taskHistoryResponse.tasks) {
          const adaptedTasks = taskHistoryResponse.tasks.map(task => {
            // 计算单个任务的持续时间（分钟）
            // 使用startTime作为开始时间，如果没有则使用createdTime
            const startTimeStr = task.startTime || task.createdTime;
            const duration = task.completedAt
              ? Math.max(0, Math.round((new Date(task.completedAt).getTime() - new Date(startTimeStr).getTime()) / (1000 * 60)))
              : null;

            return {
              id: task.taskId,
              taskName: task.taskName,
              contractTitle: task.taskName,
              contractType: task.contractType,
              status: task.status,
              progress: task.progressDetail?.progress || parseInt(task.progress) || 0,
              completedClauses: Math.floor(((task.progressDetail?.progress || parseInt(task.progress) || 0) / 100) * 20),
              totalClauses: 20,
              riskLevel: 'medium', // 默认值，可以根据需要调整
              duration: duration,
              createdAt: task.createdTime,
              completedAt: task.completedAt,
              fileUuid: task.fileUuid || '', // 使用API返回的fileUuid
              contractId: task.contractId,
              isDraft: task.configuration?.isDraft || false // 添加isDraft字段
            };
          });
          setTasks(adaptedTasks);

          // 存储API返回的平均时长（如果有的话）
          if (taskHistoryResponse.statistics?.averageDuration) {
            setApiAverageDuration(taskHistoryResponse.statistics.averageDuration);
          }
        }

      } catch (error) {
        console.error('获取数据失败:', error);
        // TODO: 在生产环境中应该显示错误提示
      } finally {
        setLoading(false);
      }
    };

    initializeData();
  }, [searchParams]);

  // 当筛选条件变化时重新获取任务历史
  useEffect(() => {
    // 跳过初始化调用，因为已经在initializeData中处理了
    // 使用一个标志来跟踪是否是初始化调用
    const isInitialMount = tasks.length === 0 && statusFilter === 'all' && typeFilter === 'all' && searchKeyword === '';
    if (isInitialMount) return;

    const fetchFilteredTasks = async () => {
      try {
        setLoading(true);

        const params: any = {
          pageNum: 0,
          pageSize: 50,
          sort: 'createdTime',
          direction: 'desc'
        };

        // 添加搜索参数（后端搜索）
        if (searchKeyword && searchKeyword.trim() !== '') {
          params.taskName = searchKeyword.trim();
        }

        if (statusFilter && statusFilter !== 'all') {
          params.taskStatus = statusFilter;
        }
        if (typeFilter && typeFilter !== 'all') {
          params.contractType = typeFilter;
        }

        const taskHistoryResponse = await getTaskHistory(params);
        if (taskHistoryResponse.tasks) {
          const adaptedTasks = taskHistoryResponse.tasks.map(task => {
            // 计算单个任务的持续时间（分钟）
            // 使用startTime作为开始时间，如果没有则使用createdTime
            const startTimeStr = task.startTime || task.createdTime;
            const duration = task.completedAt
              ? Math.max(0, Math.round((new Date(task.completedAt).getTime() - new Date(startTimeStr).getTime()) / (1000 * 60)))
              : null;

            return {
              id: task.taskId,
              taskName: task.taskName,
              contractTitle: task.taskName,
              contractType: task.contractType,
              status: task.status,
              progress: task.progressDetail?.progress || parseInt(task.progress) || 0,
              completedClauses: Math.floor(((task.progressDetail?.progress || parseInt(task.progress) || 0) / 100) * 20),
              totalClauses: 20,
              riskLevel: 'medium',
              duration: duration,
              createdAt: task.createdTime,
              completedAt: task.completedAt,
              fileUuid: task.fileUuid || '', // 使用API返回的fileUuid
              contractId: task.contractId,
              isDraft: task.configuration?.isDraft || false // 添加isDraft字段
            };
          });
          setTasks(adaptedTasks);
        }
      } catch (error) {
        console.error('获取筛选后的任务列表失败:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchFilteredTasks();
  }, [statusFilter, typeFilter, searchKeyword]);

  // 处理搜索：Enter键触发
  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      setSearchKeyword(searchQuery);
    }
  };

  // 处理搜索：失去焦点时触发
  const handleSearchBlur = () => {
    setSearchKeyword(searchQuery);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600">加载任务列表...</p>
        </div>
      </div>
    );
  }

  // 注意：前端不再进行过滤，所有过滤逻辑通过后端API处理
  // 后端搜索已启用，直接使用tasks数据
  const filteredTasks = tasks;

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // 获取合同类型的中文显示
  const getContractTypeLabel = (type: string) => {
    const mapping = contractTypeMapping.find(item => item.value === type);
    return mapping ? mapping.label : type;
  };

  // 构建编辑任务URL - 只传递taskId参数，其他信息通过API获取
  const buildEditTaskUrl = (task: any) => {
    const params = new URLSearchParams();

    params.append('taskId', task.taskId || task.id);

    const url = `/contracts/new?${params.toString()}`;
    return url;
  };

  const formatDuration = (minutes: number | null) => {
    if (!minutes) return '-';
    return `${minutes}分钟`;
  };

  // 处理删除任务
  const handleDeleteTask = async (taskId: string) => {
    if (!canDeleteTask) {
      toast.error('当前用户无权限操作，请联系管理员', {
        position: 'top-right',
        duration: 3000,
      });
      return;
    }

    try {
      console.log('开始删除任务:', taskId);
      await deleteReviewTask(taskId);
      console.log('任务删除成功，重新加载任务列表');

      // 重新加载任务列表以获取最新数据
      const params: any = {
        pageNum: 0,
        pageSize: 50,
        sort: 'createdTime',
        direction: 'desc'
      };

      if (statusFilter && statusFilter !== 'all') {
        params.taskStatus = statusFilter;
      }
      if (typeFilter && typeFilter !== 'all') {
        params.contractType = typeFilter;
      }

      const taskHistoryResponse = await getTaskHistory(params);
      if (taskHistoryResponse.tasks) {
        const adaptedTasks = taskHistoryResponse.tasks.map(task => {
          // 计算单个任务的持续时间（分钟）
          // 使用startTime作为开始时间，如果没有则使用createdTime
          const startTimeStr = task.startTime || task.createdTime;
          const duration = task.completedAt
            ? Math.max(0, Math.round((new Date(task.completedAt).getTime() - new Date(startTimeStr).getTime()) / (1000 * 60)))
            : null;

          return {
            id: task.taskId,
            taskName: task.taskName,
            contractTitle: task.taskName,
            contractType: task.contractType,
            status: task.status,
            progress: task.progressDetail?.progress || parseInt(task.progress) || 0,
            completedClauses: Math.floor(((task.progressDetail?.progress || parseInt(task.progress) || 0) / 100) * 20),
            totalClauses: 20,
            riskLevel: 'medium',
            duration: duration,
            createdAt: task.createdTime,
            completedAt: task.completedAt,
            fileUuid: task.fileUuid || '',
            contractId: task.contractId,
            isDraft: task.configuration?.isDraft || false
          };
        });
        setTasks(adaptedTasks);
      }
      
      toast.success('任务删除成功');
    } catch (error) {
      console.error('删除任务失败:', error);
      toast.error('删除任务失败，请稍后重试');
    }
  };

  // 处理创建任务 - 导航到合同上传页面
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

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1>任务历史</h1>
          <p className="text-gray-600 mt-1">
            查看和管理所有合同审查任务
          </p>
        </div>
        <Button 
          onClick={handleCreateTask}
          disabled={!canCreateTask}
        >
          <Plus className="h-4 w-4 mr-2" />
          新建审查
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">总任务</p>
                <p className="text-2xl font-semibold">{tasks.length}</p>
              </div>
              <FileText className="h-8 w-8 text-gray-400" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">已完成</p>
                <p className="text-2xl font-semibold text-green-600">
                  {tasks.filter(t => t.status === 'COMPLETED').length}
                </p>
              </div>
              <Calendar className="h-8 w-8 text-green-400" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">执行中</p>
                <p className="text-2xl font-semibold text-blue-600">
                  {tasks.filter(t => t.status === 'RUNNING').length}
                </p>
              </div>
              <Clock className="h-8 w-8 text-blue-400" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">平均时长</p>
                <p className="text-2xl font-semibold">
                  {apiAverageDuration > 0
                    ? `${apiAverageDuration}分钟`
                    : (() => {
                        const tasksWithDuration = tasks.filter(t => t.duration);
                        if (tasksWithDuration.length === 0) return '0分钟';
                        const avgDuration = Math.round(
                          tasksWithDuration.reduce((sum, t) => sum + (t.duration || 0), 0) /
                          tasksWithDuration.length
                        );
                        return `${avgDuration}分钟`;
                      })()
                  }
                </p>
              </div>
              <Clock className="h-8 w-8 text-gray-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>任务列表</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="h-4 w-4 absolute left-3 top-3 text-gray-400" />
                <Input
                  placeholder="搜索合同标题..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={handleSearchKeyDown}
                  onBlur={handleSearchBlur}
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
                {taskStatuses.map(status => (
                  <SelectItem key={status.value} value={status.value}>{status.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部类型</SelectItem>
                {contractTypeMapping.map(type => (
                  <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Tasks Table */}
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>合同信息</TableHead>
                  <TableHead>合同类型</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead>进度</TableHead>
                  <TableHead>风险等级</TableHead>
                  <TableHead>创建时间</TableHead>
                  <TableHead>耗时</TableHead>
                  <TableHead>操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTasks.map((task) => (
                  <TableRow key={task.id}>
                    <TableCell>
                      <div className="font-medium">{task.taskName}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{getContractTypeLabel(task.contractType)}</div>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={task.status} />
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <Progress value={task.progress} className="w-20" />
                          <span className="text-sm text-gray-600">{task.progress}%</span>
                        </div>
                        <div className="text-xs text-gray-500">
                          {task.completedClauses}/{task.totalClauses} 条款
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {task.riskLevel ? (
                        <RiskBadge riskLevel={task.riskLevel} />
                      ) : (
                        <span className="text-sm text-gray-400">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {formatTime(task.createdAt)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {formatDuration(task.duration)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-1">
                        {/* 根据isDraft显示不同的按钮 */}
                        {task.isDraft ? (
                          canEditTask ? (
                            <Button variant="ghost" size="sm" asChild>
                              <Link to={buildEditTaskUrl(task)} title="编辑草稿">
                                <Edit className="h-4 w-4" />
                              </Link>
                            </Button>
                          ) : (
                            <Button 
                              variant="ghost" 
                              size="sm"
                              title="编辑草稿"
                              onClick={() => toast.error('当前用户无权限操作，请联系管理员', { position: 'top-right' })}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                          )
                        ) : (
                          <Button variant="ghost" size="sm" asChild>
                            <Link to={`/tasks/${task.id}`} title="查看详情">
                              <Eye className="h-4 w-4" />
                            </Link>
                          </Button>
                        )}

                        {/* 已完成的任务显示报告按钮 */}
                        {task.status === 'COMPLETED' && !task.isDraft && (
                          <Button variant="ghost" size="sm" asChild>
                            <Link to={`/reports/${task.id}`} title="查看报告">
                              <FileText className="h-4 w-4" />
                            </Link>
                          </Button>
                        )}

                        {/* 删除任务按钮 */}
                        {canDeleteTask ? (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                title="删除任务"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>确认删除任务</AlertDialogTitle>
                                <AlertDialogDescription>
                                  您确定要删除任务 "{task.taskName}" 吗？此操作不可撤销。
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>取消</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDeleteTask(task.id)}
                                  className="bg-red-600 hover:bg-red-700"
                                >
                                  删除
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        ) : (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            title="删除任务"
                            onClick={() => toast.error('当前用户无权限操作，请联系管理员', { position: 'top-right' })}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          
          {filteredTasks.length === 0 && (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">暂无任务</h3>
              <p className="text-gray-600 mb-4">没有找到符合条件的审查任务</p>
              <Button
                onClick={handleCreateTask}
                disabled={!canCreateTask}
              >
                创建首个审查任务
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}