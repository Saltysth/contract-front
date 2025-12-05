import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { StatusBadge, RiskBadge } from './StatusBadge';
import { 
  Search, 
  Filter, 
  Eye, 
  FileText, 
  Plus,
  Clock,
  Calendar,
  AlertTriangle
} from 'lucide-react';
// API调用: 引入任务管理相关API函数
import { getTasks, Task } from '../services/api';

export function TaskList() {
  // API集成: 任务列表状态管理
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [searchParams] = useSearchParams();

  // API调用: 组件挂载时获取任务列表
  useEffect(() => {
    const fetchTasks = async () => {
      try {
        // 从URL参数获取过滤条件
        const status = searchParams.get('status');
        if (status && status !== 'all') {
          setStatusFilter(status);
        }
        
        const data = await getTasks({
          status: status || undefined,
          limit: 50
        });
        setTasks(data);
      } catch (error) {
        console.error('获取任务列表失败:', error);
        // TODO: 在生产环境中应该显示错误提示
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, [searchParams]);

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

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = searchQuery === '' || 
      task.contractTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.contractType.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
    const matchesType = typeFilter === 'all' || task.contractType === typeFilter;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDuration = (minutes: number | null) => {
    if (!minutes) return '-';
    return `${minutes}分钟`;
  };

  const contractTypes = Array.from(new Set(tasks.map(task => task.contractType)));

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
        <Button asChild>
          <Link to="/contracts/new">
            <Plus className="h-4 w-4 mr-2" />
            新建审查
          </Link>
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
                  {tasks.filter(t => t.status === 'succeeded').length}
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
                  {tasks.filter(t => t.status === 'running').length}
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
                  {Math.round(
                    tasks.filter(t => t.duration).reduce((sum, t) => sum + (t.duration || 0), 0) / 
                    tasks.filter(t => t.duration).length
                  )}分钟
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
                  placeholder="搜索合同标题或类型..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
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
                <SelectItem value="succeeded">已完成</SelectItem>
                <SelectItem value="running">执行中</SelectItem>
                <SelectItem value="failed">失败</SelectItem>
                <SelectItem value="pending">待开始</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部类型</SelectItem>
                {contractTypes.map(type => (
                  <SelectItem key={type} value={type}>{type}</SelectItem>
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
                      <div className="font-medium">{task.contractTitle}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{task.contractType}</div>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={task.status as any} />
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
                        <RiskBadge riskLevel={task.riskLevel as any} />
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
                        <Button variant="ghost" size="sm" asChild>
                          <Link to={`/tasks/${task.id}`}>
                            <Eye className="h-4 w-4" />
                          </Link>
                        </Button>
                        {task.status === 'succeeded' && (
                          <Button variant="ghost" size="sm" asChild>
                            <Link to={`/reports/${task.id}`}>
                              <FileText className="h-4 w-4" />
                            </Link>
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
              <Button asChild>
                <Link to="/contracts/new">创建首个审查任务</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}