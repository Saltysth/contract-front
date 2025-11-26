import React, { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
// API调用: 引入文章对比相关API函数
import { getArticleComparison, exportComparison, ArticleComparison } from '../services/api';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Switch } from './ui/switch';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { 
  ArrowLeft, 
  Search, 
  ChevronUp, 
  ChevronDown,
  Columns,
  FileText,
  FileDown,
  Eye,
  EyeOff,
  ArrowUpDown,
  Target,
  Download
} from 'lucide-react';

// 模拟文章数据，包含详细的diff信息
const articleData = {
  title: "智能合同审查平台技术方案",
  contractId: "contract-001",
  lastModified: "2025-09-15T10:30:00Z",
  paragraphs: [
    {
      id: "para-1",
      title: "平台概述",
      originalContent: "智能合同审查平台是一个基于人工智能技术的企业级应用系统，旨在为法务团队提供高效、准确的合同条款分析和风险识别服务。该平台采用先进的自然语言处理技术，能够自动识别合同中的关键条款，并根据预设的规则和历史案例提供专业的审查意见。",
      modifiedContent: "智能合同审查平台是一个基于人工智能和机器学习技术的企业级应用系统，专门为法务团队和合规部门提供高效、准确、智能化的合同条款分析和风险识别服务。该平台采用最新的自然语言处理技术和深度学习算法，能够自动识别、分析合同中的关键条款，并根据行业最佳实践、法律法规要求以及企业历史案例数据库提供专业的审查意见和改进建议。",
      hasChanges: true,
      changeType: "modification",
      changes: [
        { type: "add", text: "和机器学习技术", position: 19 },
        { type: "add", text: "专门", position: 35 },
        { type: "add", text: "和合规部门", position: 45 },
        { type: "add", text: "、智能化", position: 65 },
        { type: "replace", old: "先进的", new: "最新的", position: 95 },
        { type: "add", text: "和深度学习算法", position: 115 },
        { type: "add", text: "、分析", position: 135 },
        { type: "replace", old: "预设的规则和历史案例", new: "行业最佳实践、法律法规要求以及企业历史案例数据库", position: 160 },
        { type: "add", text: "和改进建议", position: 195 }
      ],
      riskPoints: [
        { id: "risk-1-1", type: "medium", description: "技术栈描述需要更具体", position: 95 }
      ]
    },
    {
      id: "para-2", 
      title: "核心功能",
      originalContent: "平台的核心功能包括合同上传、自动分类、条款抽取、风险评估和报告生成。用户可以通过简单的操作界面完成整个审查流程，系统会自动生成详细的审查报告，帮助用户快速了解合同的潜在风险和改进建议。",
      modifiedContent: "平台的核心功能模块包括：智能合同上传与格式识别、基于AI的自动分类与标签化、精准的条款抽取与语义分析、多维度风险评估与等级划分、以及可视化的审查报告自动生成。用户可以通过直观友好的操作界面，轻松完成从合同上传到最终报告输出的完整审查流程。系统将自动生成包含风险热力图、条款对比分析、改进建议清单等内容的专业审查报告，帮助用户快速准确地了解合同的潜在法律风险、商业风险以及具体的优化改进方案。",
      hasChanges: true,
      changeType: "modification",
      changes: [
        { type: "add", text: "模块", position: 8 },
        { type: "replace", old: "合同上传", new: "智能合同上传与格式识别", position: 15 },
        { type: "replace", old: "自动分类", new: "基于AI的自动分类与标签化", position: 25 },
        { type: "replace", old: "条款抽取", new: "精准的条款抽取与语义分析", position: 35 },
        { type: "replace", old: "风险评估", new: "多维度风险评估与等级划分", position: 45 },
        { type: "replace", old: "报告生成", new: "可视化的审查报告自动生成", position: 55 },
        { type: "replace", old: "简单的", new: "直观友好的", position: 75 },
        { type: "add", text: "，轻松", position: 85 },
        { type: "replace", old: "整个审查流程", new: "从合同上传到最终报告输出的完整审查流程", position: 95 },
        { type: "add", text: "将", position: 105 },
        { type: "add", text: "包含风险热力图、条款对比分析、改进建议清单等内容的专业", position: 125 },
        { type: "add", text: "快速准确地", position: 145 },
        { type: "add", text: "潜在法律风险、商业风险以及具体的优化改进方案", position: 165 }
      ],
      riskPoints: [
        { id: "risk-2-1", type: "low", description: "功能描述过于详细", position: 125 }
      ]
    },
    {
      id: "para-3",
      title: "技术架构",
      originalContent: "在技术架构方面，平台采用分布式微服务架构，确保系统的高可用性和扩展性。前端使用React技术栈，后端基于Java Spring Boot框架，数据库采用MySQL存储结构化数据，同时集成了Elasticsearch用于全文检索功能。",
      modifiedContent: "在技术架构方面，平台采用分布式微服务架构，确保系统的高可用性和扩展性。前端使用React技术栈，后端基于Java Spring Boot框架，数据库采用MySQL存储结构化数据，同时集成了Elasticsearch用于全文检索功能。",
      hasChanges: false,
      changeType: "none",
      changes: [],
      riskPoints: []
    },
    {
      id: "para-4",
      title: "集成能力",
      originalContent: "平台具备完善的权限管理和审计功能，支持多租户模式，能够满足大型企业的复杂组织架构需求。同时提供API接口，方便与现有的ERP、CRM等企业系统进行集成。",
      modifiedContent: "平台具备企业级的权限管理体系和全程审计追踪功能，支持多租户SaaS模式部署，能够灵活适应大型企业的复杂组织架构和多层级权限需求。平台提供标准化的RESTful API接口和SDK开发包，支持与企业现有的ERP、CRM、OA、财务系统等进行无缝集成，实现合同数据的统一管理和工作流程的自动化衔接。",
      hasChanges: true,
      changeType: "modification",
      changes: [
        { type: "replace", old: "完善的", new: "企业级的", position: 8 },
        { type: "add", text: "体系", position: 18 },
        { type: "replace", old: "和审计功能", new: "和全程审计追踪功能", position: 25 },
        { type: "add", text: "SaaS模式部署", position: 45 },
        { type: "add", text: "灵活", position: 55 },
        { type: "add", text: "和多层级权限需求", position: 75 },
        { type: "add", text: "平台", position: 85 },
        { type: "add", text: "标准化的RESTful", position: 95 },
        { type: "add", text: "和SDK开发包", position: 105 },
        { type: "add", text: "企业现有的", position: 115 },
        { type: "add", text: "、OA、财务系统", position: 125 },
        { type: "add", text: "无缝", position: 135 },
        { type: "add", text: "，实现合同数据的统一管理和工作流程的自动化衔接", position: 145 }
      ],
      riskPoints: [
        { id: "risk-4-1", type: "high", description: "集成复杂度较高", position: 115 }
      ]
    }
  ]
};

export function ComparisonPage() {
  const { taskId } = useParams();
  const navigate = useNavigate();
  
  // 状态管理
  const [selectedParagraph, setSelectedParagraph] = useState<string>('para-1');
  const [syncScroll, setSyncScroll] = useState(true);
  const [viewMode, setViewMode] = useState<'side-by-side' | 'original-only' | 'modified-only'>('side-by-side');
  const [showOnlyChanges, setShowOnlyChanges] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [highlightedRisk, setHighlightedRisk] = useState<string | null>(null);
  const [highlightTimeout, setHighlightTimeout] = useState<NodeJS.Timeout | null>(null);
  
  // 引用
  const originalScrollRef = useRef<HTMLDivElement>(null);
  const modifiedScrollRef = useRef<HTMLDivElement>(null);
  const isScrolling = useRef(false);

  // 过滤段落
  const filteredParagraphs = articleData.paragraphs.filter(paragraph => {
    const matchesSearch = searchTerm === '' || 
      paragraph.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      paragraph.originalContent.toLowerCase().includes(searchTerm.toLowerCase()) ||
      paragraph.modifiedContent.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = !showOnlyChanges || paragraph.hasChanges;
    
    return matchesSearch && matchesFilter;
  });

  // 获取有变更的段落用于导航
  const changedParagraphs = articleData.paragraphs.filter(p => p.hasChanges);
  const currentChangeIndex = changedParagraphs.findIndex(p => p.id === selectedParagraph);

  // 段落点击处理
  const handleParagraphClick = (paragraphId: string) => {
    setSelectedParagraph(paragraphId);
    scrollToElement(paragraphId);
  };

  // 风险点点击处理
  const handleRiskClick = (riskId: string, paragraphId: string) => {
    setSelectedParagraph(paragraphId);
    setHighlightedRisk(riskId);
    
    // 清除之前的高亮定时器
    if (highlightTimeout) {
      clearTimeout(highlightTimeout);
    }
    
    // 滚动到对应段落
    scrollToElement(paragraphId);
    
    // 2秒后淡化高亮
    const timeout = setTimeout(() => {
      setHighlightedRisk(null);
    }, 2000);
    setHighlightTimeout(timeout);
  };

  // 滚动到指定元素
  const scrollToElement = (elementId: string) => {
    const originalElement = document.getElementById(`original-${elementId}`);
    const modifiedElement = document.getElementById(`modified-${elementId}`);
    
    if (originalElement && modifiedElement && syncScroll) {
      isScrolling.current = true;
      originalElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      modifiedElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      
      // 重置滚动标志
      setTimeout(() => {
        isScrolling.current = false;
      }, 1000);
    } else if (originalElement && viewMode === 'original-only') {
      originalElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (modifiedElement && viewMode === 'modified-only') {
      modifiedElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // 导航到上一处/下一处变更
  const navigateToChange = (direction: 'prev' | 'next') => {
    if (changedParagraphs.length === 0) return;
    
    let newIndex = currentChangeIndex;
    if (direction === 'prev') {
      newIndex = currentChangeIndex > 0 ? currentChangeIndex - 1 : changedParagraphs.length - 1;
    } else {
      newIndex = currentChangeIndex < changedParagraphs.length - 1 ? currentChangeIndex + 1 : 0;
    }
    
    const targetParagraph = changedParagraphs[newIndex];
    handleParagraphClick(targetParagraph.id);
  };

  // 渲染差异文本
  const renderDiffText = (content: string, changes: any[], isOriginal: boolean = true) => {
    if (!changes || changes.length === 0) {
      return <span>{content}</span>;
    }

    // 这里简化处理，实际项目中需要复杂的diff算法
    const parts = [];
    let lastIndex = 0;

    changes.forEach((change, index) => {
      // 添加变更前的文本
      if (change.position > lastIndex) {
        parts.push(
          <span key={`text-${index}`}>
            {content.substring(lastIndex, change.position)}
          </span>
        );
      }

      // 添加变更文本
      if (change.type === 'add' && !isOriginal) {
        parts.push(
          <span 
            key={`add-${index}`}
            className="bg-[#E6FFED] px-1 rounded"
            style={{ backgroundColor: '#E6FFED' }}
          >
            {change.text}
          </span>
        );
      } else if (change.type === 'delete' && isOriginal) {
        parts.push(
          <span 
            key={`del-${index}`}
            className="bg-[#FFEBEB] px-1 rounded line-through"
            style={{ backgroundColor: '#FFEBEB' }}
          >
            {change.old}
          </span>
        );
      } else if (change.type === 'replace') {
        if (isOriginal) {
          parts.push(
            <span 
              key={`rep-old-${index}`}
              className="bg-[#FFEBEB] px-1 rounded line-through"
              style={{ backgroundColor: '#FFEBEB' }}
            >
              {change.old}
            </span>
          );
        } else {
          parts.push(
            <span 
              key={`rep-new-${index}`}
              className="bg-[#EAF2FF] px-1 rounded border-b-2 border-blue-400"
              style={{ backgroundColor: '#EAF2FF' }}
            >
              {change.new}
            </span>
          );
        }
      }

      lastIndex = change.position + (change.old?.length || 0);
    });

    // 添加剩余文本
    if (lastIndex < content.length) {
      parts.push(
        <span key="text-end">
          {content.substring(lastIndex)}
        </span>
      );
    }

    return <>{parts}</>;
  };

  // 获取目录项状态样式
  const getTocItemStyle = (paragraph: any) => {
    if (!paragraph.hasChanges) {
      return 'text-gray-600 border-gray-200'; // 未变更
    }
    if (paragraph.changeType === 'modification') {
      return 'text-yellow-700 border-yellow-300 bg-yellow-50'; // 已修改
    }
    return 'text-green-700 border-green-300 bg-green-50'; // 优化
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-20">
        <div className="max-w-full mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" onClick={() => navigate(`/reports/${taskId}`)}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                返回报告
              </Button>
              <div>
                <h1 className="text-xl font-medium">{articleData.title} - 文章对比</h1>
                <p className="text-sm text-gray-600">
                  最后修改: {new Date(articleData.lastModified).toLocaleString()}
                </p>
              </div>
            </div>
            
            {/* 工具栏 */}
            <div className="flex items-center space-x-4">
              {/* 视图模式切换 */}
              <Select value={viewMode} onValueChange={(value: any) => setViewMode(value)}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="side-by-side">
                    <Columns className="h-4 w-4 inline mr-2" />
                    并排模式
                  </SelectItem>
                  <SelectItem value="original-only">
                    <FileText className="h-4 w-4 inline mr-2" />
                    仅原文
                  </SelectItem>
                  <SelectItem value="modified-only">
                    <FileDown className="h-4 w-4 inline mr-2" />
                    仅修改后
                  </SelectItem>
                </SelectContent>
              </Select>

              {/* 同步滚动开关 */}
              {viewMode === 'side-by-side' && (
                <div className="flex items-center space-x-2">
                  <Switch 
                    checked={syncScroll} 
                    onCheckedChange={setSyncScroll}
                    id="sync-scroll"
                  />
                  <label htmlFor="sync-scroll" className="text-sm text-gray-700">
                    <ArrowUpDown className="h-4 w-4 inline mr-1" />
                    同步滚动
                  </label>
                </div>
              )}

              {/* 只看差异开关 */}
              <div className="flex items-center space-x-2">
                <Switch 
                  checked={showOnlyChanges} 
                  onCheckedChange={setShowOnlyChanges}
                  id="show-changes"
                />
                <label htmlFor="show-changes" className="text-sm text-gray-700">
                  {showOnlyChanges ? <Eye className="h-4 w-4 inline mr-1" /> : <EyeOff className="h-4 w-4 inline mr-1" />}
                  只看差异
                </label>
              </div>

              {/* 导出按钮 */}
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                导出对比
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* 主要内容区域 */}
      <div className="flex h-[calc(100vh-73px)]">
        {/* 左侧目录 */}
        <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium">文章目录</h3>
              {changedParagraphs.length > 0 && (
                <div className="flex items-center space-x-1">
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => navigateToChange('prev')}
                    disabled={changedParagraphs.length === 0}
                  >
                    <ChevronUp className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => navigateToChange('next')}
                    disabled={changedParagraphs.length === 0}
                  >
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
            
            {/* 搜索框 */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="搜索段落..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 text-sm"
              />
            </div>
          </div>
          
          {/* 目录列表 */}
          <ScrollArea className="flex-1">
            <div className="p-4 space-y-2">
              {filteredParagraphs.map((paragraph, index) => (
                <button
                  key={paragraph.id}
                  onClick={() => handleParagraphClick(paragraph.id)}
                  className={`w-full text-left p-3 rounded-lg border transition-all ${
                    selectedParagraph === paragraph.id 
                      ? 'ring-2 ring-blue-200 border-blue-300' 
                      : getTocItemStyle(paragraph)
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-mono bg-gray-100 px-2 py-1 rounded">
                        {index + 1}
                      </span>
                      <span className="font-medium text-sm">{paragraph.title}</span>
                    </div>
                    {paragraph.hasChanges && (
                      <Badge 
                        variant="outline"
                        className={paragraph.changeType === 'modification' ? 'border-yellow-300 text-yellow-700' : 'border-green-300 text-green-700'}
                      >
                        {paragraph.changeType === 'modification' ? '已修改' : '已优化'}
                      </Badge>
                    )}
                  </div>
                  
                  {/* 风险点 */}
                  {paragraph.riskPoints.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {paragraph.riskPoints.map((risk) => (
                        <button
                          key={risk.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRiskClick(risk.id, paragraph.id);
                          }}
                          className={`text-xs px-2 py-1 rounded-full border transition-all ${
                            risk.type === 'high' ? 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100' :
                            risk.type === 'medium' ? 'bg-yellow-50 text-yellow-700 border-yellow-200 hover:bg-yellow-100' :
                            'bg-green-50 text-green-700 border-green-200 hover:bg-green-100'
                          }`}
                        >
                          <Target className="h-3 w-3 inline mr-1" />
                          {risk.description}
                        </button>
                      ))}
                    </div>
                  )}
                  
                  <p className="text-xs text-gray-500 mt-2 line-clamp-2">
                    {paragraph.originalContent.substring(0, 80)}...
                  </p>
                </button>
              ))}
            </div>
          </ScrollArea>
        </div>

        {/* 内容区域 */}
        <div className="flex-1 flex">
          {/* 原文列 */}
          {(viewMode === 'side-by-side' || viewMode === 'original-only') && (
            <div className="flex-1 flex flex-col bg-white">
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                <h3 className="font-medium flex items-center">
                  <FileText className="h-4 w-4 mr-2" />
                  原文内容
                </h3>
              </div>
              <ScrollArea className="flex-1" ref={originalScrollRef}>
                <div className="p-6 space-y-6">
                  {filteredParagraphs.map((paragraph) => (
                    <Card 
                      key={paragraph.id}
                      id={`original-${paragraph.id}`}
                      className={`transition-all duration-300 ${
                        selectedParagraph === paragraph.id ? 'ring-2 ring-blue-200' : ''
                      } ${
                        highlightedRisk && paragraph.riskPoints.some(r => r.id === highlightedRisk)
                          ? 'ring-2 ring-orange-200 bg-orange-50 opacity-100'
                          : highlightedRisk 
                          ? 'opacity-30'
                          : ''
                      }`}
                    >
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base flex items-center justify-between">
                          <span>{paragraph.title}</span>
                          <span className="text-xs font-mono bg-gray-100 px-2 py-1 rounded">
                            {paragraph.id}
                          </span>
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm leading-relaxed">
                          {renderDiffText(paragraph.originalContent, paragraph.changes, true)}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </ScrollArea>
            </div>
          )}

          {/* 分隔线 */}
          {viewMode === 'side-by-side' && (
            <div className="w-px bg-gray-200"></div>
          )}

          {/* 修改后列 */}
          {(viewMode === 'side-by-side' || viewMode === 'modified-only') && (
            <div className="flex-1 flex flex-col bg-white">
              <div className="px-6 py-4 border-b border-gray-200 bg-green-50">
                <h3 className="font-medium flex items-center">
                  <FileDown className="h-4 w-4 mr-2" />
                  修改后内容
                </h3>
              </div>
              <ScrollArea className="flex-1" ref={modifiedScrollRef}>
                <div className="p-6 space-y-6">
                  {filteredParagraphs.map((paragraph) => (
                    <Card 
                      key={paragraph.id}
                      id={`modified-${paragraph.id}`}
                      className={`transition-all duration-300 ${
                        selectedParagraph === paragraph.id ? 'ring-2 ring-blue-200' : ''
                      } ${
                        paragraph.hasChanges ? 'border-green-200' : ''
                      } ${
                        highlightedRisk && paragraph.riskPoints.some(r => r.id === highlightedRisk)
                          ? 'ring-2 ring-orange-200 bg-orange-50 opacity-100'
                          : highlightedRisk 
                          ? 'opacity-30'
                          : ''
                      }`}
                    >
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base flex items-center justify-between">
                          <span>{paragraph.title}</span>
                          <div className="flex items-center space-x-2">
                            {paragraph.hasChanges && (
                              <Badge 
                                variant="outline"
                                className="border-green-300 text-green-700"
                              >
                                已优化
                              </Badge>
                            )}
                            <span className="text-xs font-mono bg-gray-100 px-2 py-1 rounded">
                              {paragraph.id}
                            </span>
                          </div>
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm leading-relaxed">
                          {renderDiffText(paragraph.modifiedContent, paragraph.changes, false)}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </ScrollArea>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}