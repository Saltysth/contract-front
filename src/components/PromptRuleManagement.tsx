import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Switch } from './ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from './ui/alert-dialog';
import {
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  X,
  Bot,
  User,
  Settings
} from 'lucide-react';
import { toast } from 'sonner';
import {
  PromptRule,
  PromptRuleSearchRequest,
  CreatePromptRuleRequest,
  UpdatePromptRuleRequest,
  searchPromptRules,
  createPromptRule,
  updatePromptRule,
  deletePromptRule,
  enablePromptRule,
  disablePromptRule,
} from '../services/api';
import {
    BUSINESS_CONSTANTS
} from '../config';

export function PromptRuleManagement() {
  const [prompts, setPrompts] = useState<PromptRule[]>([]);
  const [loading, setLoading] = useState(false);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize] = useState(20);

  // 搜索过滤器状态
  const [searchFilters, setSearchFilters] = useState<PromptRuleSearchRequest>({
    page: 0,
    size: 20,
    sort: 'createdTime',
    direction: 'DESC'
  });
  const [showFilters, setShowFilters] = useState(false);

  // 对话框状态
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [currentPrompt, setCurrentPrompt] = useState<PromptRule | null>(null);

  // 表单状态
  const [formData, setFormData] = useState<CreatePromptRuleRequest>({
    promptName: '',
    promptType: 'CUSTOM',
    promptRole: 'SYSTEM',
    promptContent: '',
    enabled: true,
    responseFormat: 'markdown',
    remark: ''
  });

  // 加载数据
  useEffect(() => {
    loadPrompts();
  }, [searchFilters]);

  const loadPrompts = async () => {
    setLoading(true);
    try {
      const response = await searchPromptRules(searchFilters);
      setPrompts(response.content);
      setTotalElements(response.totalElements);
      setTotalPages(response.totalPages);
      setCurrentPage(response.number);
    } catch (error) {
      toast.error('加载提示词列表失败');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (keyword: string) => {
    setSearchFilters(prev => ({
      ...prev,
      promptName: keyword || undefined,
      keyword: keyword || undefined,
      page: 0
    }));
  };

  const handleFilterChange = (key: string, value: any) => {
    setSearchFilters(prev => ({
      ...prev,
      [key]: value === '' ? undefined : value,
      page: 0
    }));
  };

  const resetFilters = () => {
    setSearchFilters({
      page: 0,
      size: pageSize,
      sort: 'createdTime',
      direction: 'DESC'
    });
  };

  const handlePageChange = (newPage: number) => {
    setSearchFilters(prev => ({
      ...prev,
      page: newPage
    }));
  };

  const handleCreate = () => {
    setFormData({
      promptName: '',
      promptType: 'CUSTOM',
      promptRole: 'SYSTEM',
      promptContent: '',
      enabled: true,
      responseFormat: 'markdown',
      remark: ''
    });
    setCreateDialogOpen(true);
  };

  const handleEdit = (prompt: PromptRule) => {
    setCurrentPrompt(prompt);
    setFormData({
      promptName: prompt.promptName,
      promptType: prompt.promptType,
      promptRole: prompt.promptRole,
      promptContent: prompt.promptContent,
      enabled: prompt.enabled,
      responseFormat: prompt.responseFormat,
      remark: prompt.remark || ''
    });
    setEditDialogOpen(true);
  };

  const handleDelete = (prompt: PromptRule) => {
    setCurrentPrompt(prompt);
    setDeleteDialogOpen(true);
  };

  const handleToggleStatus = async (prompt: PromptRule) => {
    try {
      if (prompt.enabled) {
        await disablePromptRule(prompt.id);
        toast.success('已禁用提示词');
      } else {
        await enablePromptRule(prompt.id);
        toast.success('已启用提示词');
      }
      loadPrompts();
    } catch (error) {
      toast.error('状态切换失败');
      console.error(error);
    }
  };

  const submitCreate = async () => {
    if (!validateForm()) return;

    try {
      await createPromptRule(formData);
      toast.success('提示词创建成功');
      setCreateDialogOpen(false);
      loadPrompts();
    } catch (error) {
      toast.error('提示词创建失败');
      console.error(error);
    }
  };

  const submitEdit = async () => {
    if (!currentPrompt || !validateForm()) return;

    try {
      await updatePromptRule(currentPrompt.id, {
        promptName: formData.promptName,
        promptContent: formData.promptContent,
        enabled: formData.enabled,
        responseFormat: formData.responseFormat,
        remark: formData.remark
      });
      toast.success('提示词更新成功');
      setEditDialogOpen(false);
      loadPrompts();
    } catch (error) {
      toast.error('提示词更新失败');
      console.error(error);
    }
  };

  const confirmDelete = async () => {
    if (!currentPrompt) return;

    try {
      await deletePromptRule(currentPrompt.id);
      toast.success('提示词删除成功');
      setDeleteDialogOpen(false);
      loadPrompts();
    } catch (error) {
      toast.error('提示词删除失败');
      console.error(error);
    }
  };

  const validateForm = () => {
    if (!formData.promptName.trim()) {
      toast.error('请输入提示词名称');
      return false;
    }
    if (!formData.promptContent.trim()) {
      toast.error('请输入提示词内容');
      return false;
    }
    return true;
  };

  const getPromptTypeBadge = (type: string) => {
    const config = {
      INNER: { label: '内置提示词', color: 'bg-green-100 text-green-700' },
      CUSTOM: { label: '自定义提示词', color: 'bg-blue-100 text-blue-700' }
    };
    const { label, color } = config[type as keyof typeof config] || config.CUSTOM;
    return <Badge className={color}>{label}</Badge>;
  };

  const getPromptRoleBadge = (role: string) => {
    const config = {
      SYSTEM: { label: '系统', icon: Bot, color: 'bg-purple-100 text-purple-700' },
      USER: { label: '用户', icon: User, color: 'bg-orange-100 text-orange-700' },
      ASSISTANT: { label: '助手', icon: Settings, color: 'bg-cyan-100 text-cyan-700' }
    };
    const { label, icon, color } = config[role as keyof typeof config] || config.SYSTEM;
    return (
      <Badge variant="outline" className={`${color} flex items-center gap-1`}>
        {React.createElement(icon, { className: "h-3 w-3" })}
        {label}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      {/* 页面头部 */}
      <Card>
        <CardHeader>
          <CardTitle>提示词模板管理</CardTitle>
          <CardDescription>配置和管理AI提示词模板，支持内置和自定义提示词</CardDescription>
        </CardHeader>
        <CardContent>
          {/* 搜索和操作栏 */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3 flex-1 max-w-2xl">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="搜索提示词名称..."
                  className="pl-10"
                  onChange={(e) => handleSearch(e.target.value)}
                />
              </div>
              <Button
                variant={showFilters ? "default" : "outline"}
                onClick={() => setShowFilters(!showFilters)}
              >
                <Filter className="h-4 w-4 mr-2" />
                过滤器
              </Button>
              <Button variant="outline" onClick={resetFilters}>
                <RefreshCw className="h-4 w-4 mr-2" />
                重置
              </Button>
            </div>
            <Button onClick={handleCreate} className="bg-blue-600 hover:bg-blue-700">
              <Plus className="h-4 w-4 mr-2" />
              新建提示词
            </Button>
          </div>

          {/* 高级过滤器 */}
          {showFilters && (
            <Card className="mb-6 bg-gray-50">
              <CardContent className="pt-6">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label>提示词类型</Label>
                    <Select
                      value={searchFilters.promptTypes?.[0] || ''}
                      onValueChange={(value) => handleFilterChange('promptTypes', value ? [value as any] : undefined)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="全部类型" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">全部类型</SelectItem>
                        <SelectItem value="INNER">内置提示词</SelectItem>
                        <SelectItem value="CUSTOM">自定义提示词</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>提示词角色</Label>
                    <Select
                      value={searchFilters.promptRoles?.[0] || ''}
                      onValueChange={(value) => handleFilterChange('promptRoles', value ? [value as any] : undefined)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="全部角色" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">全部角色</SelectItem>
                        <SelectItem value="SYSTEM">系统提示词</SelectItem>
                        <SelectItem value="USER">用户提示词</SelectItem>
                        <SelectItem value="ASSISTANT">助手提示词</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>启用状态</Label>
                    <Select
                      value={searchFilters.enabled === undefined ? '' : searchFilters.enabled.toString()}
                      onValueChange={(value) => handleFilterChange('enabled', value === '' ? undefined : value === 'true')}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="全部状态" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">全部状态</SelectItem>
                        <SelectItem value="true">已启用</SelectItem>
                        <SelectItem value="false">已禁用</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>响应格式</Label>
                    <Select
                      value={searchFilters.responseFormat || ''}
                      onValueChange={(value) => handleFilterChange('responseFormat', value || undefined)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="全部格式" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">全部格式</SelectItem>
                        {BUSINESS_CONSTANTS.PROMPT_RESPONSE_FORMATS.map(format => (
                          <SelectItem key={format} value={format}>{format}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* 提示词列表表格 */}
          {loading ? (
            <div className="text-center py-12 text-gray-500">加载中...</div>
          ) : prompts.length === 0 ? (
            <div className="text-center py-12 text-gray-500">暂无提示词数据</div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[250px]">提示词名称</TableHead>
                    <TableHead>类型</TableHead>
                    <TableHead>角色</TableHead>
                    <TableHead>响应格式</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead>创建时间</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {prompts.map((prompt) => (
                    <TableRow key={prompt.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium text-gray-900">{prompt.promptName}</div>
                          {prompt.remark && (
                            <div className="text-xs text-gray-500 mt-1">{prompt.remark}</div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{getPromptTypeBadge(prompt.promptType)}</TableCell>
                      <TableCell>{getPromptRoleBadge(prompt.promptRole)}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          {prompt.responseFormat || 'markdown'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Switch
                          checked={prompt.enabled}
                          onCheckedChange={() => handleToggleStatus(prompt)}
                        />
                      </TableCell>
                      <TableCell className="text-sm text-gray-500">
                        {new Date(prompt.createdTime).toLocaleDateString('zh-CN')}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(prompt)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(prompt)}
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* 分页 */}
              <div className="flex items-center justify-between mt-6">
                <div className="text-sm text-gray-500">
                  共 {totalElements} 条记录，第 {currentPage + 1} / {totalPages} 页
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 0}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i;
                    } else if (currentPage < 3) {
                      pageNum = i;
                    } else if (currentPage > totalPages - 4) {
                      pageNum = totalPages - 5 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                    return (
                      <Button
                        key={pageNum}
                        variant={currentPage === pageNum ? "default" : "outline"}
                        size="sm"
                        onClick={() => handlePageChange(pageNum)}
                      >
                        {pageNum + 1}
                      </Button>
                    );
                  })}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage >= totalPages - 1}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* 创建提示词对话框 */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>新建提示词模板</DialogTitle>
            <DialogDescription>创建新的AI提示词模板</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <Label>提示词名称 *</Label>
                <Input
                  placeholder="例如：合同审查标准提示词"
                  value={formData.promptName}
                  onChange={(e) => setFormData({ ...formData, promptName: e.target.value })}
                />
              </div>
              <div>
                <Label>提示词类型 *</Label>
                <Select
                  value={formData.promptType}
                  onValueChange={(value: any) => setFormData({ ...formData, promptType: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="INNER">内置提示词</SelectItem>
                    <SelectItem value="CUSTOM">自定义提示词</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>提示词角色 *</Label>
                <Select
                  value={formData.promptRole}
                  onValueChange={(value: any) => setFormData({ ...formData, promptRole: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SYSTEM">系统提示词</SelectItem>
                    <SelectItem value="USER">用户提示词</SelectItem>
                    <SelectItem value="ASSISTANT">助手提示词</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>响应格式</Label>
                <Select
                  value={formData.responseFormat || 'markdown'}
                  onValueChange={(value) => setFormData({ ...formData, responseFormat: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {BUSINESS_CONSTANTS.PROMPT_RESPONSE_FORMATS.map(format => (
                      <SelectItem key={format} value={format}>{format}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-2">
                <Label>提示词内容 *</Label>
                <Textarea
                  placeholder="请输入提示词的具体内容..."
                  rows={8}
                  value={formData.promptContent}
                  onChange={(e) => setFormData({ ...formData, promptContent: e.target.value })}
                />
              </div>
              <div className="col-span-2">
                <Label>备注</Label>
                <Input
                  placeholder="可选的备注信息"
                  value={formData.remark}
                  onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={submitCreate} className="bg-blue-600 hover:bg-blue-700">
              创建提示词
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 编辑提示词对话框 */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>编辑提示词模板</DialogTitle>
            <DialogDescription>修改现有的AI提示词模板</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <Label>提示词名称 *</Label>
                <Input
                  placeholder="例如：合同审查标准提示词"
                  value={formData.promptName}
                  onChange={(e) => setFormData({ ...formData, promptName: e.target.value })}
                />
              </div>
              <div>
                <Label>提示词类型 *</Label>
                <Select
                  value={formData.promptType}
                  onValueChange={(value: any) => setFormData({ ...formData, promptType: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="INNER">内置提示词</SelectItem>
                    <SelectItem value="CUSTOM">自定义提示词</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>提示词角色 *</Label>
                <Select
                  value={formData.promptRole}
                  onValueChange={(value: any) => setFormData({ ...formData, promptRole: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SYSTEM">系统提示词</SelectItem>
                    <SelectItem value="USER">用户提示词</SelectItem>
                    <SelectItem value="ASSISTANT">助手提示词</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>响应格式</Label>
                <Select
                  value={formData.responseFormat || 'markdown'}
                  onValueChange={(value) => setFormData({ ...formData, responseFormat: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {BUSINESS_CONSTANTS.PROMPT_RESPONSE_FORMATS.map(format => (
                      <SelectItem key={format} value={format}>{format}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-2">
                <Label>提示词内容 *</Label>
                <Textarea
                  placeholder="请输入提示词的具体内容..."
                  rows={8}
                  value={formData.promptContent}
                  onChange={(e) => setFormData({ ...formData, promptContent: e.target.value })}
                />
              </div>
              <div className="col-span-2">
                <Label>备注</Label>
                <Input
                  placeholder="可选的备注信息"
                  value={formData.remark}
                  onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={submitEdit} className="bg-blue-600 hover:bg-blue-700">
              保存修改
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 删除确认对话框 */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>
              确定要删除提示词「{currentPrompt?.promptName}」吗？此操作无法撤销。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
              删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}