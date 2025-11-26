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
  X
} from 'lucide-react';
import { toast } from 'sonner';
import { 
  ReviewRule, 
  ReviewRuleSearchRequest,
  CreateReviewRuleRequest,
  UpdateReviewRuleRequest,
  searchReviewRules,
  createReviewRule,
  updateReviewRule,
  deleteReviewRule,
  toggleReviewRuleStatus,
  getContractTypes,
  getClauseTypes
} from '../services/api';

export function ReviewRuleManagement() {
  const [rules, setRules] = useState<ReviewRule[]>([]);
  const [loading, setLoading] = useState(false);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize] = useState(10);
  
  // 搜索过滤器状态
  const [searchFilters, setSearchFilters] = useState<ReviewRuleSearchRequest>({
    page: 0,
    size: 10,
    sort: 'createTime',
    direction: 'DESC'
  });
  const [showFilters, setShowFilters] = useState(false);
  
  // 对话框状态
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [currentRule, setCurrentRule] = useState<ReviewRule | null>(null);
  
  // 表单状态
  const [formData, setFormData] = useState<CreateReviewRuleRequest>({
    ruleName: '',
    ruleType: 'specific',
    applicableContractType: [],
    applicableClauseType: [],
    ruleContent: '',
    promptModeCode: 1,
    remark: ''
  });
  
  // 下拉选项
  const [contractTypes, setContractTypes] = useState<string[]>([]);
  const [clauseTypes, setClauseTypes] = useState<string[]>([]);
  
  // 加载数据
  useEffect(() => {
    loadRules();
    loadOptions();
  }, [searchFilters]);
  
  const loadRules = async () => {
    setLoading(true);
    try {
      const response = await searchReviewRules(searchFilters);
      setRules(response.content);
      setTotalElements(response.totalElements);
      setTotalPages(response.totalPages);
      setCurrentPage(response.number);
    } catch (error) {
      toast.error('加载规则列表失败');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };
  
  const loadOptions = async () => {
    try {
      const [contracts, clauses] = await Promise.all([
        getContractTypes(),
        getClauseTypes()
      ]);
      setContractTypes(contracts);
      setClauseTypes(clauses);
    } catch (error) {
      console.error('加载选项失败', error);
    }
  };
  
  const handleSearch = (keyword: string) => {
    setSearchFilters(prev => ({
      ...prev,
      ruleName: keyword || undefined,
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
      sort: 'createTime',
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
      ruleName: '',
      ruleType: 'specific',
      applicableContractType: [],
      applicableClauseType: [],
      ruleContent: '',
      promptModeCode: 1,
      remark: ''
    });
    setCreateDialogOpen(true);
  };
  
  const handleEdit = (rule: ReviewRule) => {
    setCurrentRule(rule);
    setFormData({
      ruleName: rule.ruleName,
      ruleType: rule.ruleType,
      applicableContractType: rule.applicableContractType,
      applicableClauseType: rule.applicableClauseType,
      ruleContent: rule.ruleContent,
      promptModeCode: rule.promptModeCode,
      remark: rule.remark || ''
    });
    setEditDialogOpen(true);
  };
  
  const handleDelete = (rule: ReviewRule) => {
    setCurrentRule(rule);
    setDeleteDialogOpen(true);
  };
  
  const handleToggleStatus = async (rule: ReviewRule) => {
    try {
      await toggleReviewRuleStatus(rule.id, !rule.enabled);
      toast.success(rule.enabled ? '已禁用规则' : '已启用规则');
      loadRules();
    } catch (error) {
      toast.error('状态切换失败');
      console.error(error);
    }
  };
  
  const submitCreate = async () => {
    if (!validateForm()) return;
    
    try {
      await createReviewRule(formData);
      toast.success('规则创建成功');
      setCreateDialogOpen(false);
      loadRules();
    } catch (error) {
      toast.error('规则创建失败');
      console.error(error);
    }
  };
  
  const submitEdit = async () => {
    if (!currentRule || !validateForm()) return;
    
    try {
      await updateReviewRule(currentRule.id, formData as UpdateReviewRuleRequest);
      toast.success('规则更新成功');
      setEditDialogOpen(false);
      loadRules();
    } catch (error) {
      toast.error('规则更新失败');
      console.error(error);
    }
  };
  
  const confirmDelete = async () => {
    if (!currentRule) return;
    
    try {
      await deleteReviewRule(currentRule.id);
      toast.success('规则删除成功');
      setDeleteDialogOpen(false);
      loadRules();
    } catch (error) {
      toast.error('规则删除失败');
      console.error(error);
    }
  };
  
  const validateForm = () => {
    if (!formData.ruleName.trim()) {
      toast.error('请输入规则名称');
      return false;
    }
    if (formData.applicableContractType.length === 0) {
      toast.error('请选择适用合同类型');
      return false;
    }
    if (formData.applicableClauseType.length === 0) {
      toast.error('请选择适用条款类型');
      return false;
    }
    if (!formData.ruleContent.trim()) {
      toast.error('请输入规则内容');
      return false;
    }
    return true;
  };
  
  const getRuleTypeBadge = (ruleType: string) => {
    const config = {
      specific: { label: '专属规则', color: 'bg-blue-100 text-blue-700' },
      fallback: { label: '兜底规则', color: 'bg-green-100 text-green-700' },
      extended: { label: '扩展规则', color: 'bg-purple-100 text-purple-700' }
    };
    const { label, color } = config[ruleType as keyof typeof config] || config.specific;
    return <Badge className={color}>{label}</Badge>;
  };
  
  const getPromptModeBadge = (code: number) => {
    const config = {
      0: { label: '基础模式', color: 'bg-gray-100 text-gray-700' },
      1: { label: '标准模式', color: 'bg-blue-100 text-blue-700' },
      2: { label: '高级模式', color: 'bg-orange-100 text-orange-700' }
    };
    const { label, color } = config[code as keyof typeof config] || config[1];
    return <Badge variant="outline" className={color}>{label}</Badge>;
  };
  
  const toggleContractType = (type: string) => {
    setFormData(prev => ({
      ...prev,
      applicableContractType: prev.applicableContractType.includes(type)
        ? prev.applicableContractType.filter(t => t !== type)
        : [...prev.applicableContractType, type]
    }));
  };
  
  const toggleClauseType = (type: string) => {
    setFormData(prev => ({
      ...prev,
      applicableClauseType: prev.applicableClauseType.includes(type)
        ? prev.applicableClauseType.filter(t => t !== type)
        : [...prev.applicableClauseType, type]
    }));
  };

  return (
    <div className="space-y-6">
      {/* 页面头部 */}
      <Card>
        <CardHeader>
          <CardTitle>审查规则管理</CardTitle>
          <CardDescription>配置和管理合同审查规则，支持专属规则、兜底规则和扩展规则</CardDescription>
        </CardHeader>
        <CardContent>
          {/* 搜索和操作栏 */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3 flex-1 max-w-2xl">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="搜索规则名称..."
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
              新建规则
            </Button>
          </div>

          {/* 高级过滤器 */}
          {showFilters && (
            <Card className="mb-6 bg-gray-50">
              <CardContent className="pt-6">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label>规则类型</Label>
                    <Select
                      value={searchFilters.ruleType || ''}
                      onValueChange={(value) => handleFilterChange('ruleType', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="全部类型" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">全部类型</SelectItem>
                        <SelectItem value="specific">专属规则</SelectItem>
                        <SelectItem value="fallback">兜底规则</SelectItem>
                        <SelectItem value="extended">扩展规则</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>合同类型</Label>
                    <Select
                      value={searchFilters.contractType || ''}
                      onValueChange={(value) => handleFilterChange('contractType', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="全部合同类型" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">全部合同类型</SelectItem>
                        {contractTypes.map(type => (
                          <SelectItem key={type} value={type}>{type}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>条款类型</Label>
                    <Select
                      value={searchFilters.clauseType || ''}
                      onValueChange={(value) => handleFilterChange('clauseType', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="全部条款类型" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">全部条款类型</SelectItem>
                        {clauseTypes.map(type => (
                          <SelectItem key={type} value={type}>{type}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>提示词模式</Label>
                    <Select
                      value={searchFilters.promptModeCode?.toString() || ''}
                      onValueChange={(value) => handleFilterChange('promptModeCode', value ? parseInt(value) : undefined)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="全部模式" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">全部模式</SelectItem>
                        <SelectItem value="0">基础模式</SelectItem>
                        <SelectItem value="1">标准模式</SelectItem>
                        <SelectItem value="2">高级模式</SelectItem>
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
                </div>
              </CardContent>
            </Card>
          )}

          {/* 规则列表表格 */}
          {loading ? (
            <div className="text-center py-12 text-gray-500">加载中...</div>
          ) : rules.length === 0 ? (
            <div className="text-center py-12 text-gray-500">暂无规则数据</div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[250px]">规则名称</TableHead>
                    <TableHead>规则类型</TableHead>
                    <TableHead>适用合同</TableHead>
                    <TableHead>适用条款</TableHead>
                    <TableHead>提示词模式</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead>更新时间</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rules.map((rule) => (
                    <TableRow key={rule.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium text-gray-900">{rule.ruleName}</div>
                          {rule.remark && (
                            <div className="text-xs text-gray-500 mt-1">{rule.remark}</div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{getRuleTypeBadge(rule.ruleType)}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {rule.applicableContractType.slice(0, 2).map((type, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {type}
                            </Badge>
                          ))}
                          {rule.applicableContractType.length > 2 && (
                            <Badge variant="outline" className="text-xs">
                              +{rule.applicableContractType.length - 2}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {rule.applicableClauseType.slice(0, 2).map((type, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {type}
                            </Badge>
                          ))}
                          {rule.applicableClauseType.length > 2 && (
                            <Badge variant="outline" className="text-xs">
                              +{rule.applicableClauseType.length - 2}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{getPromptModeBadge(rule.promptModeCode)}</TableCell>
                      <TableCell>
                        <Switch
                          checked={rule.enabled}
                          onCheckedChange={() => handleToggleStatus(rule)}
                        />
                      </TableCell>
                      <TableCell className="text-sm text-gray-500">
                        {new Date(rule.updateTime).toLocaleDateString('zh-CN')}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(rule)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(rule)}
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

      {/* 创建规则对话框 */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>新建审查规则</DialogTitle>
            <DialogDescription>创建新的合同审查规则</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <Label>规则名称 *</Label>
                <Input
                  placeholder="例如：采购合同-质量异议期校验"
                  value={formData.ruleName}
                  onChange={(e) => setFormData({ ...formData, ruleName: e.target.value })}
                />
              </div>
              <div>
                <Label>规则类型 *</Label>
                <Select
                  value={formData.ruleType}
                  onValueChange={(value: any) => setFormData({ ...formData, ruleType: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="specific">专属规则</SelectItem>
                    <SelectItem value="fallback">兜底规则</SelectItem>
                    <SelectItem value="extended">扩展规则</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>提示词模式 *</Label>
                <Select
                  value={formData.promptModeCode.toString()}
                  onValueChange={(value) => setFormData({ ...formData, promptModeCode: parseInt(value) as 0 | 1 | 2 })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">基础模式</SelectItem>
                    <SelectItem value="1">标准模式</SelectItem>
                    <SelectItem value="2">高级模式</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-2">
                <Label>适用合同类型 *</Label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {contractTypes.map(type => (
                    <Badge
                      key={type}
                      variant={formData.applicableContractType.includes(type) ? "default" : "outline"}
                      className="cursor-pointer"
                      onClick={() => toggleContractType(type)}
                    >
                      {type}
                      {formData.applicableContractType.includes(type) && (
                        <X className="ml-1 h-3 w-3" />
                      )}
                    </Badge>
                  ))}
                </div>
              </div>
              <div className="col-span-2">
                <Label>适用条款类型 *</Label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {clauseTypes.map(type => (
                    <Badge
                      key={type}
                      variant={formData.applicableClauseType.includes(type) ? "default" : "outline"}
                      className="cursor-pointer"
                      onClick={() => toggleClauseType(type)}
                    >
                      {type}
                      {formData.applicableClauseType.includes(type) && (
                        <X className="ml-1 h-3 w-3" />
                      )}
                    </Badge>
                  ))}
                </div>
              </div>
              <div className="col-span-2">
                <Label>规则内容 *</Label>
                <Textarea
                  placeholder="描述该规则的详细审查标准和要求..."
                  rows={6}
                  value={formData.ruleContent}
                  onChange={(e) => setFormData({ ...formData, ruleContent: e.target.value })}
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
              创建规则
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 编辑规则对话框 */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>编辑审查规则</DialogTitle>
            <DialogDescription>修改现有的合同审查规则</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <Label>规则名称 *</Label>
                <Input
                  placeholder="例如：采购合同-质量异议期校验"
                  value={formData.ruleName}
                  onChange={(e) => setFormData({ ...formData, ruleName: e.target.value })}
                />
              </div>
              <div>
                <Label>规则类型 *</Label>
                <Select
                  value={formData.ruleType}
                  onValueChange={(value: any) => setFormData({ ...formData, ruleType: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="specific">专属规则</SelectItem>
                    <SelectItem value="fallback">兜底规则</SelectItem>
                    <SelectItem value="extended">扩展规则</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>提示词模式 *</Label>
                <Select
                  value={formData.promptModeCode.toString()}
                  onValueChange={(value) => setFormData({ ...formData, promptModeCode: parseInt(value) as 0 | 1 | 2 })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">基础模式</SelectItem>
                    <SelectItem value="1">标准模式</SelectItem>
                    <SelectItem value="2">高级模式</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-2">
                <Label>适用合同类型 *</Label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {contractTypes.map(type => (
                    <Badge
                      key={type}
                      variant={formData.applicableContractType.includes(type) ? "default" : "outline"}
                      className="cursor-pointer"
                      onClick={() => toggleContractType(type)}
                    >
                      {type}
                      {formData.applicableContractType.includes(type) && (
                        <X className="ml-1 h-3 w-3" />
                      )}
                    </Badge>
                  ))}
                </div>
              </div>
              <div className="col-span-2">
                <Label>适用条款类型 *</Label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {clauseTypes.map(type => (
                    <Badge
                      key={type}
                      variant={formData.applicableClauseType.includes(type) ? "default" : "outline"}
                      className="cursor-pointer"
                      onClick={() => toggleClauseType(type)}
                    >
                      {type}
                      {formData.applicableClauseType.includes(type) && (
                        <X className="ml-1 h-3 w-3" />
                      )}
                    </Badge>
                  ))}
                </div>
              </div>
              <div className="col-span-2">
                <Label>规则内容 *</Label>
                <Textarea
                  placeholder="描述该规则的详细审查标准和要求..."
                  rows={6}
                  value={formData.ruleContent}
                  onChange={(e) => setFormData({ ...formData, ruleContent: e.target.value })}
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
              确定要删除规则「{currentRule?.ruleName}」吗？此操作无法撤销。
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
