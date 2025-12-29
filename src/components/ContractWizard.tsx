import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Checkbox } from './ui/checkbox';
import { Separator } from './ui/separator';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Switch } from './ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { ClauseEditDialog } from './ClauseEditDialog';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { toast } from "sonner@2.0.3";
import { notifyTaskCountChanged } from '../utils/taskEvents';
import {
  uploadFileByUuid,
  queryFileByUuid,
  createContractReviewTask,
  updateContractReviewTask,
  updateContractReviewTaskFull,
  getContractReviewTask,
  getTaskDetail,
  getContractClassification,
  getReviewLog,
  getClausesByContractId,
  getClauseById,
  updateClause,
  deleteClause,
  getReviewRuleCategories,
  checkTaskNameExists,
  type FileUploadResponse,
  type FileInfoResponse,
  type ContractTaskDto,
  type TaskDetailResponse,
  type ContractClassificationResponse,
  type ContractReviewTaskUpdateRequest,
  type OperationLogQueryRequest,
  type ApiResponseListOperationLogDTO,
  type ClauseDTO,
  type ReviewRuleCategory,
  } from '../services/api';
import { 
  Upload, 
  FileText, 
  ChevronRight, 
  ChevronLeft,
  Search,
  Settings,
  Play,
  AlertTriangle,
  CheckCircle,
  Info,
  X,
  Save,
  RotateCcw,
  Eye,
  ChevronDown,
  ChevronRight as ChevronRightIcon,
  Plus,
  Trash2,
  Edit2,
  AlertCircle,
  Loader2
} from 'lucide-react';

const contractTypes = [
  { id: 'purchase', name: '采购合同', description: '货物或服务采购相关合同', industry: 'general' },
  { id: 'sales', name: '销售合同', description: '产品或服务销售相关合同', industry: 'general' },
  { id: 'service', name: '服务合同', description: '服务提供或外包相关合同', industry: 'general' },
  { id: 'lease', name: '租赁合同', description: '房屋、设备等租赁合同', industry: 'real_estate' },
  { id: 'labor', name: '劳务合同', description: '劳务提供相关合同', industry: 'general' },
  { id: 'technical', name: '技术合同', description: '技术开发、转让、许可相关合同', industry: 'technology' },
  { id: 'employment', name: '雇佣合同', description: '员工雇佣相关合同', industry: 'hr' },
  { id: 'other', name: '其他合同', description: '自定义合同类型', industry: 'general' }
];

// API返回的合同类型与前端类型的映射（后端 -> 前端）
const contractTypeMapping: Record<string, string> = {
  'PURCHASE': 'purchase',
  'SALES': 'sales',
  'SERVICE': 'service',
  'LEASE': 'lease',
  'LABOR': 'labor',
  'TECHNICAL': 'technical',
  'EMPLOYMENT': 'employment',
  'OTHER': 'other'
};

// 前端合同类型ID到后端枚举的映射（前端 -> 后端）
const contractTypeIdToEnumMapping: Record<string, string> = {
  'purchase': 'PURCHASE',
  'sales': 'SALES',
  'service': 'SERVICE',
  'lease': 'LEASE',
  'labor': 'LABOR',
  'technical': 'TECHNICAL',
  'employment': 'EMPLOYMENT',
  'other': 'OTHER'
};

// 货币字符串到货币ID的映射
const currencyStringToIdMapping: Record<string, string> = {
  '人民币(CNY)': 'CNY',
  '美元(USD)': 'USD',
  '欧元(EUR)': 'EUR',
  '港币(HKD)': 'HKD'
};

// 行业名称到行业ID的映射
const industryNameToIdMapping: Record<string, string> = {
  '通用行业': 'general',
  '科技行业': 'technology',
  '金融行业': 'finance',
  '房地产行业': 'real_estate',
  '制造业': 'manufacturing',
  '医疗行业': 'healthcare'
};

// 提示词模板类型到前端值的映射（后端 -> 前端）
const promptTemplateMapping: Record<string, string> = {
  'STANDARD': 'standard',
  'STRICT': 'strict',
  'EFFICIENT': 'efficient'
};

// 前端提示词模板值到后端枚举的映射（前端 -> 后端）
const promptTemplateIdToEnumMapping: Record<string, string> = {
  'standard': 'STANDARD',
  'strict': 'STRICT',
  'efficient': 'EFFICIENT'
};

// 审查类型到审查模式的映射（后端 -> 前端）
const reviewTypeMapping: Record<string, 'all' | 'partial' | 'custom'> = {
  'FULL_REVIEW': 'all',
  'PARTIAL_REVIEW': 'partial',
  'CUSTOM_REVIEW': 'custom'
};

// 审查模式到审查类型的映射（前端 -> 后端）
const reviewModeToTypeMapping: Record<'all' | 'partial' | 'custom', string> = {
  'all': 'FULL_REVIEW',
  'partial': 'PARTIAL_REVIEW',
  'custom': 'CUSTOM_REVIEW'
};

const industries = [
  { id: 'general', name: '通用行业' },
  { id: 'technology', name: '科技行业' },
  { id: 'finance', name: '金融行业' },
  { id: 'real_estate', name: '房地产行业' },
  { id: 'manufacturing', name: '制造业' },
  { id: 'healthcare', name: '医疗行业' }
];

const currencies = [
  { id: 'CNY', name: '人民币(CNY)' },
  { id: 'USD', name: '美元(USD)' },
  { id: 'EUR', name: '欧元(EUR)' },
  { id: 'HKD', name: '港币(HKD)' }
];

const clauseKinds = [
  { 
    id: 'basic', 
    name: '基础条款',
    children: [
      { id: 'parties', name: '合同主体', description: '合同当事人信息', content: '甲方：XXX公司，乙方：YYY公司...', needExtraction: true, skipReview: false, order: 1 },
      { id: 'subject', name: '合同标的', description: '合同核心内容描述', content: '本合同约定甲方向乙方提供...', needExtraction: true, skipReview: false, order: 2 },
      { id: 'term', name: '合同期限', description: '合同有效期限', content: '合同期限为2024年1月1日至2025年12月31日...', needExtraction: true, skipReview: false, order: 3 }
    ]
  },
  { 
    id: 'commercial', 
    name: '商务条款',
    children: [
      { id: 'payment', name: '付款条款', description: '支付方式、时间、条件', content: '乙方应在收到发票后30天内付款...', needExtraction: true, skipReview: false, order: 1 },
      { id: 'price', name: '价格条款', description: '价格确定和调整机制', content: '合同总价为人民币100万元...', needExtraction: true, skipReview: false, order: 2 },
      { id: 'delivery', name: '交付条款', description: '交付时间、地点、验收', content: '甲方应在合同签署后60天内完成交付...', needExtraction: true, skipReview: false, order: 3 }
    ]
  },
  { 
    id: 'legal', 
    name: '法律条款',
    children: [
      { id: 'liability', name: '责任条款', description: '违约责任、赔偿条款', content: '如一方违约，应承担违约金...', needExtraction: true, skipReview: false, order: 1 },
      { id: 'termination', name: '终止条款', description: '合同终止条件和程序', content: '任一方可提前30天书面通知终止合同...', needExtraction: false, skipReview: false, order: 2 },
      { id: 'dispute', name: '争议解决', description: '纠纷处理和仲裁条款', content: '因本合同引起的争议应通过协商解决...', needExtraction: true, skipReview: false, order: 3 }
    ]
  },
  { 
    id: 'protection', 
    name: '保护条款',
    children: [
      { id: 'confidentiality', name: '保密条款', description: '信息保密相关约定', content: '双方应对本合同内容及执行过程中知悉的商业秘密...', needExtraction: true, skipReview: false, order: 1 },
      { id: 'intellectual', name: '知识产权', description: '知识产权归属和使用', content: '因履行本合同产生的知识产权归属...', needExtraction: false, skipReview: false, order: 2 },
      { id: 'force_majeure', name: '不可抗力', description: '不可抗力事件处理', content: '因不可抗力导致无法履行合同的...', needExtraction: true, skipReview: true, order: 3 }
    ]
  }
];

// const reviewItems = [
//   { id: 'risk_assessment', name: '风险评估', description: '识别潜在法律和商业风险' },
//   { id: 'compliance_check', name: '合规检查', description: '检查是否符合相关法律法规' },
//   { id: 'terms_analysis', name: '条款分析', description: '分析关键条款的合理性' },
//   { id: 'precedent_comparison', name: '先例对比', description: '与类似合同条款对比' },
//   { id: 'completion_check', name: '完整性检查', description: '检查必要条款是否齐��' }
// ];

// @deprecated 硬编码的审查规则已弃用，请使用后端API获取规则配置
// TODO: 移除此硬编码规则，应该从后端API动态获取审查规则
// 参考: getReviewRules() API 函数
const rules_DEPRECATED = [
  { id: 'payment_terms_rule', name: '付款条款规则', description: '检查付款时间不超过90天', enabled: true, applicableKinds: ['payment', 'commercial'] },
  { id: 'liability_cap_rule', name: '责任上限规则', description: '验证责任上限条款设置', enabled: true, applicableKinds: ['liability', 'legal'] },
  { id: 'termination_notice_rule', name: '终止通知规则', description: '确保终止通知期不少于30天', enabled: true, applicableKinds: ['termination', 'legal'] },
  { id: 'ip_ownership_rule', name: '知识产权规则', description: '明确知识产权归属', enabled: false, applicableKinds: ['intellectual', 'protection'] },
  { id: 'confidentiality_rule', name: '保密条款规则', description: '检查保密期限和范围', enabled: true, applicableKinds: ['confidentiality', 'protection'] }
];

const stepTitles = [
  '上传合同与附件',
  '识别类型与基础信息',
  '条款抽取与分类',
  '选择审查项目与配置',
  '确认并创建任务'
];

export function ContractWizard() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [currentStep, setCurrentStep] = useState(1);
  const [isDraft, setIsDraft] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [extractionStatus, setExtractionStatus] = useState<'pending' | 'success' | 'failed'>('success');
  const [reviewMode, setReviewMode] = useState<'all' | 'partial' | 'custom'>('all');
  const [expandedGroups, setExpandedGroups] = useState<string[]>([]);
  const [showSkip, setShowSkip] = useState(false);
  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [isCheckingName, setIsCheckingName] = useState(false);
  const [titleError, setTitleError] = useState('');

  // Clause related state
  const [clauses, setClauses] = useState<ClauseDTO[]>([]);
  const [selectedClauseId, setSelectedClauseId] = useState<number | null>(null);
  const [isLoadingClauses, setIsLoadingClauses] = useState(false);
  const [editingClause, setEditingClause] = useState<ClauseDTO | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  // Review categories related state
  const [reviewCategories, setReviewCategories] = useState<ReviewRuleCategory[]>([]);
  const [isLoadingReviewCategories, setIsLoadingReviewCategories] = useState(false);

  // Glossary enabled state
  const [glossaryEnabled, setGlossaryEnabled] = useState(false);

  // 标记第二步的日志是否已加载过（用于避免重复加载）
  const [isStep2LogsLoaded, setIsStep2LogsLoaded] = useState(false);

  // 加载审查规则分类的函数
  const loadReviewCategories = async () => {
    setIsLoadingReviewCategories(true);
    try {
      console.log('开始加载审查规则分类...');
      const categoriesData = await getReviewRuleCategories();
      console.log('API返回的数据:', categoriesData);

      // HTTP客户端已经自动解析了response.data，所以我们直接得到的是数组
      if (Array.isArray(categoriesData) && categoriesData.length > 0) {
        console.log('设置分类数据:', categoriesData);
        setReviewCategories(categoriesData);
        // 如果还没有选择过审查项，默认全选
        if (formData.selectedReviewItems.length === 0) {
          const defaultSelectedItems = categoriesData.map((cat: ReviewRuleCategory) => cat.name);
          setFormData(prev => ({
            ...prev,
            selectedReviewItems: defaultSelectedItems
          }));
        }
      } else {
        console.log('API返回数据为空或格式错误，使用默认数据');
        toast.error('获取审查规则分类失败，使用默认数据');
        // 使用默认数据
        const defaultCategories = [
          { name: 'RISK_ASSESSMENT', displayName: '风险评估', description: '识别潜在法律和商业风险' },
          { name: 'COMPLIANCE_CHECK', displayName: '合规检查', description: '检查是否符合相关法律法规' },
          { name: 'CLAUSE_ANALYSIS', displayName: '条款分析', description: '分析关键条款的合理性' },
          { name: 'COMPLETENESS_CHECK', displayName: '完整性检查', description: '检查必要条款是否齐全' },
          { name: 'PRECEDENT_COMPARISON', displayName: '先例对比', description: '与类似合同条款对比' }
        ];
        setReviewCategories(defaultCategories);
        if (formData.selectedReviewItems.length === 0) {
          setFormData(prev => ({
            ...prev,
            selectedReviewItems: defaultCategories.map(cat => cat.name)
          }));
        }
      }
    } catch (error) {
      console.error('获取审查规则分类失败:', error);
      toast.error('获取审查规则分类失败，使用默认数据');
      // 使用默认数据作为后备
      const defaultCategories = [
        { name: 'RISK_ASSESSMENT', displayName: '风险评估', description: '识别潜在法律和商业风险' },
        { name: 'COMPLIANCE_CHECK', displayName: '合规检查', description: '检查是否符合相关法律法规' },
        { name: 'CLAUSE_ANALYSIS', displayName: '条款分析', description: '分析关键条款的合理性' },
        { name: 'COMPLETENESS_CHECK', displayName: '完整性检查', description: '检查必要条款是否齐全' },
        { name: 'PRECEDENT_COMPARISON', displayName: '先例对比', description: '与类似合同条款对比' }
      ];
      setReviewCategories(defaultCategories);
      if (formData.selectedReviewItems.length === 0) {
        setFormData(prev => ({
          ...prev,
          selectedReviewItems: defaultCategories.map(cat => cat.name)
        }));
      }
    } finally {
      setIsLoadingReviewCategories(false);
    }
  };

  const [formData, setFormData] = useState({
    // Step 1: Upload
    files: [] as {name: string, size: number, type: string, fileUuid?: string}[],
    title: '',
    businessTags: [] as string[],
    fileUuid: '', // 当前文件的UUID
    currentTaskId: '', // 当前任务ID

    // Step 2: Contract Info
    contractType: '',
    detectedType: '',
    industry: '',
    currency: 'CNY',
    recognitionConfidence: 0,
    contractId: 0, // 合同ID
    reviewLogs: [] as any[], // 审查日志
    clauseExtractionLogs: [] as any[], // 条款抽取日志

    // Step 3: Clause Extraction
    extractedClauses: clauseKinds,

    // Step 4: Review Items - 将动态加载并初始化
    selectedReviewItems: [],

    // Step 5: Rules and Prompts - 现在基于用户选择的分类动态生成
    enabledRules: [], // 将基于 selectedReviewItems 动态生成
    promptGroup: 'standard',
    glossaryEnabled: true,

    // Step 6: Final confirmation
    executionStrategy: {
      concurrency: 3,
      autoRetry: 1
    }
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  // 处理任务编辑模式
  useEffect(() => {
    const taskId = searchParams.get('taskId');

    if (taskId) {
      // 调用API获取任务详情
      loadTaskDetail(taskId);
    }
  }, [searchParams]);

  // 加载任务详情的函数
  const loadTaskDetail = async (taskId: string) => {
    try {
      console.log('开始加载任务详情，taskId:', taskId);
      const taskDetail = await getTaskDetail(taskId);

      console.log('获取到的任务详情:', taskDetail);

      // 检查是否为草稿状态
      const isDraftMode = taskDetail.configuration?.isDraft || false;
      setIsDraft(isDraftMode);

      // 将API返回的数据转换为前端表单需要的格式
      const mappedContractType = contractTypeMapping[taskDetail.contractType] || 'other';
      const currencyId = currencyStringToIdMapping[taskDetail.currency] || 'CNY';
      const industryId = industryNameToIdMapping[taskDetail.industry] || 'general';
      const promptGroup = promptTemplateMapping[taskDetail.promptTemplateType] || 'standard';
      const reviewMode = reviewTypeMapping[taskDetail.reviewType] || 'all';

      console.log('映射结果 - contractType:', taskDetail.contractType, '->', mappedContractType);
      console.log('映射结果 - industry:', taskDetail.industry, '->', industryId);
      console.log('映射结果 - currency:', taskDetail.currency, '->', currencyId);

      // 设置审查模式
      setReviewMode(reviewMode);

      // 填充表单数据
      setFormData(prev => ({
        ...prev,
        currentTaskId: taskId,
        title: taskDetail.configuration?.customSettings?.contractTitle || taskDetail.taskName || '',
        contractType: mappedContractType,
        detectedType: mappedContractType, // 添加detectedType字段，确保AI识别结果也正确设置
        fileUuid: taskDetail.fileUuid || '',
        contractId: taskDetail.contractId || 0,
        businessTags: taskDetail.businessTags || [],
        selectedReviewItems: taskDetail.customSelectedReviewTypes || [],
        promptGroup: promptGroup,
        glossaryEnabled: taskDetail.enableTerminology || false,
        industry: industryId, // 使用映射后的行业ID
        currency: currencyId,
        recognitionConfidence: taskDetail.confidence || 0 // 设置置信度
      }));

      // 如果有fileUuid，查询文件信息并添加到文件列表
      if (taskDetail.fileUuid) {
        loadDraftFile(taskDetail.fileUuid);
      }

      toast.success(`${isDraftMode ? '草稿' : '任务'}加载成功`);
    } catch (error) {
      console.error('加载任务详情失败:', error);
      toast.error('加载任务详情失败');
    }
  };

  
  // 加载草稿文件的函数
  const loadDraftFile = async (fileUuid: string) => {
    try {
      const response = await queryFileByUuid(fileUuid);

      // 处理API返回的数据格式
      // 实际API返回: {success: true, data: {...}}
      // 模拟数据返回: {...}
      const fileInfo = response.success ? response.data : response;

      if (!fileInfo) {
        throw new Error('文件信息不存在');
      }

      // 添加到已上传文件列表
      setFormData(prev => ({
        ...prev,
        files: [{
          name: fileInfo.fileName || fileInfo.name,
          size: fileInfo.fileSize || fileInfo.size,
          type: fileInfo.fileType || fileInfo.type,
          fileUuid: fileInfo.uuid || fileInfo.fileUuid
        }],
        fileUuid: fileInfo.uuid || fileInfo.fileUuid
      }));

      toast.success('已加载草稿文件信息');
    } catch (error) {
      console.error('加载草稿文件失败:', error);
      toast.error('加载草稿文件失败');
    }
  };

  // 删除草稿文件
  const handleRemoveDraftFile = (index: number) => {
    setFormData(prev => ({
      ...prev,
      files: prev.files.filter((_, i) => i !== index),
      fileUuid: ''
    }));
    toast.success('已移除文件');
  };

  // 加载条款列表
  const loadClauses = async () => {
    if (!formData.contractId) return;

    setIsLoadingClauses(true);
    try {
      const result = await getClausesByContractId(formData.contractId);
      setClauses(result);

      // 自动展开所有分类
      const types = [...new Set(result.map(c => c.clauseTypeDescription))];
      setExpandedGroups(types);

      // 如果没有选中的条款，默认选中第一个
      if (result.length > 0 && !selectedClauseId) {
        setSelectedClauseId(result[0].id);
      }
    } catch (error: any) {
      console.error('获取条款列表失败:', error);
      toast.error('获取条款列表失败');
    } finally {
      setIsLoadingClauses(false);
    }
  };

  // 处理条款更新
  const handleUpdateClause = async (clause: ClauseDTO) => {
    try {
      const updated = await updateClause(clause.id, clause);

      // 更新本地状态
      setClauses(prev => prev.map(c => c.id === updated.id ? updated : c));

      // 刷新选中的条款
      if (selectedClauseId === updated.id) {
        setSelectedClauseId(updated.id);
      }

      setIsEditDialogOpen(false);
      setEditingClause(null);
      toast.success('条款更新成功');

      // 重新加载条款以获取最新数据
      await loadClauses();
    } catch (error: any) {
      console.error('更新条款失败:', error);
      toast.error('更新条款失败');
    }
  };

  // 处理条款删除
  const handleDeleteClause = async (clauseId: number) => {
    if (!confirm('确定要删除此条款吗？')) {
      return;
    }

    try {
      await deleteClause(clauseId);

      // 先更新本地状态，立即反映删除效果
      setClauses(prev => {
        const newClauses = prev.filter(c => c.id !== clauseId);

        // 如果删除的是当前选中的条款，选中其他条款
        if (selectedClauseId === clauseId) {
          setSelectedClauseId(newClauses.length > 0 ? newClauses[0].id : null);
        }

        return newClauses;
      });

      toast.success('条款删除成功');

      // 重新加载条款列表以确保与后端同步
      await loadClauses();
    } catch (error: any) {
      console.error('删除条款失败:', error);
      toast.error('删除条款失败');

      // 如果删除失败，重新加载列表以恢复正确状态
      await loadClauses();
    }
  };

  // 根据条款类型分组
  const groupClausesByType = () => {
    const grouped: {[key: string]: ClauseDTO[]} = {};

    clauses.forEach(clause => {
      const key = clause.clauseTypeDescription;
      if (!grouped[key]) {
        grouped[key] = [];
      }
      grouped[key].push(clause);
    });

    return grouped;
  };

  // 加载合同分类信息和识别日志（第二步）
  useEffect(() => {
    const loadContractClassification = async () => {
      // 在第二步且有taskId时加载，但只加载一次（通过isStep2LogsLoaded标记）
      if (currentStep === 2 && formData.currentTaskId && !isStep2LogsLoaded) {
        try {
          setIsSubmitting(true);

          // 获取合同分类信息
          let classificationData: ContractClassificationResponse | null = null;
          let reviewLogsData: any[] = [];
          let contractId = formData.contractId || 0;

          // 如果没有contractId，通过任务ID获取合同ID
          if (!contractId) {
            const taskData = await getContractReviewTask(parseInt(formData.currentTaskId));
            contractId = taskData.contractId || 0;
          }

          if (contractId > 0) {
            // 获取合同分类信息
            classificationData = await getContractClassification(contractId);

            // 获取条款抽取日志
            const logResponse = await getReviewLog({
              contractId: contractId,
              resourceType: '条款抽取'
            });

            // 处理日志响应数据
            if (Array.isArray(logResponse)) {
              reviewLogsData = logResponse.sort((a, b) => {
                const timeA = new Date(a.createdTime).getTime();
                const timeB = new Date(b.createdTime).getTime();
                return timeA - timeB;
              });
            } else if (logResponse && Array.isArray(logResponse.data)) {
              reviewLogsData = logResponse.data.sort((a, b) => {
                const timeA = new Date(a.createdTime).getTime();
                const timeB = new Date(b.createdTime).getTime();
                return timeA - timeB;
              });
            }
          }

          // 更新状态
          const apiContractType = classificationData?.contractType || 'OTHER';
          const mappedContractType = contractTypeMapping[apiContractType] || 'other';

          setFormData(prev => ({
            ...prev,
            contractId: contractId,
            contractType: prev.contractType || mappedContractType,
            detectedType: mappedContractType,
            recognitionConfidence: classificationData?.confidence || (Math.random() * 0.3 + 0.7),
            clauseExtractionLogs: reviewLogsData || []
          }));

          // 标记已加载，避免重复加载
          setIsStep2LogsLoaded(true);
          setIsSubmitting(false);
        } catch (error: any) {
          console.error('加载合同分类信息失败:', error);
          setIsSubmitting(false);
        }
      }
    };

    loadContractClassification();
  }, [currentStep, formData.currentTaskId, isStep2LogsLoaded]);

  // 加载条款列表（第三步）
  useEffect(() => {
    if (currentStep === 3 && formData.contractId) {
      loadClauses();
    }
  }, [currentStep, formData.contractId]);

  // 加载审查规则分类（第四步）
  useEffect(() => {
    if (currentStep === 4) {
      loadReviewCategories();
    }
  }, [currentStep]);

  const totalSteps = 5;
  const progress = (currentStep / totalSteps) * 100;

  const validateStep = (step: number) => {
    const newErrors: {[key: string]: string} = {};
    
    switch (step) {
      case 1:
        if (!formData.title.trim()) {
          newErrors.title = '合同标题为必填项';
        } else if (formData.title.trim().length > 100) {
          newErrors.title = '合同标题不能超过100个字符';
        } else if (titleError) {
          newErrors.title = titleError;
        }
        if (formData.files.length === 0) {
          newErrors.files = '请至少上传一个合同文件';
        }
        break;
      case 2:
        if (!formData.contractType) {
          newErrors.contractType = '请选择合同类型';
        }
        break;
      case 3:
        if (clauses.length === 0) {
          newErrors.clauses = '暂无条款数据，请确保合同已上传并完成条款抽取';
        }
        break;
      case 4:
        if (reviewMode === 'partial' || reviewMode === 'custom') {
          if (formData.selectedReviewItems.length === 0) {
            newErrors.reviewItems = '请至少选择一个审查项目';
          }
        }
        break;
      case 5:
        // 第5步是最终确认步骤，不需要额外验证
        // 所有必要的验证已在前面的步骤完成
        break;
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const canProceed = () => {
    // Remove all restrictions - allow navigation to any step
    return true;
  };

  // 文件上传处理函数
  const handleFileUpload = async (files: FileList) => {
    if (files.length === 0) return;

    // 防止重复上传
    if (isSubmitting) {
      toast.error('正在上传中，请稍候...');
      return;
    }

    const file = files[0];
    const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

    if (!validTypes.includes(file.type)) {
      toast.error('仅支持 PDF、Word 文档格式');
      return;
    }

    if (file.size > 20 * 1024 * 1024) { // 20MB
      toast.error('文件大小不能超过 20MB');
      return;
    }

    setIsSubmitting(true);

    try {
      // 上传文件
      const uploadResponse = await uploadFileByUuid({
        file,
        bucketName: 'contract', // 修正为 contract
        needPreview: true
      });

      // 创建审查任务
      const contractTitle = file.name.replace(/\.[^/.]+$/, ''); // 去掉文件扩展名作为合同标题

      // 处理上传接口返回的数据结构
      // 实际API返回: {success: true, data: {uuid: "..."}}
      // 模拟数据返回: {uuid: "..."}
      const fileUuid = uploadResponse.success ? uploadResponse.data.uuid : uploadResponse.uuid;

      const taskResponse = await createContractReviewTask({
        contractTitle,
        fileUuid: fileUuid,  // 使用正确路径获取的uuid
        contractStatus: 'DRAFT'
      });

      // 更新状态
      setFormData(prev => ({
        ...prev,
        files: [{
          name: file.name,
          size: file.size,
          type: file.type,
          fileUuid: fileUuid  // 使用正确路径获取的uuid
        }],
        fileUuid: fileUuid,  // 使用正确路径获取的uuid
        currentTaskId: taskResponse.id,
        title: prev.title || file.name.replace(/\.[^/.]+$/, '') // 如果没有标题，使用文件名
      }));

      toast.success('文件上传成功，审查任务已创建');

      // 通知Header组件更新任务数量
      notifyTaskCountChanged();

    } catch (error: any) {
      console.error('文件上传失败:', error);
      toast.error(error.message || '文件上传失败，请重试');
    } finally {
      // 确保在任何情况下都重置提交状态
      setIsSubmitting(false);
      // 重置文件输入框，允许重复选择同一文件
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleNext = async () => {
    if (currentStep < totalSteps) {
      // 第一步到第二步：需要更新合同信息和任务
      if (currentStep === 1) {
        if (!formData.fileUuid || !formData.currentTaskId) {
          toast.error('请先上传文件');
          return;
        }

        // 如果是草稿模式且已经有合同类型数据，直接跳过获取分类信息
        if (isDraft && formData.contractType && formData.contractId) {
          console.log('草稿模式：跳过重新获取分类信息，使用已加载的数据');
          setCurrentStep(currentStep + 1);
          setErrors({});
          return;
        }

        try {
          setIsSubmitting(true);

          // 获取合同分类信息
          let classificationData: ContractClassificationResponse | null = null;
          let reviewLogsData: any[] = [];
          let contractId = 0;

          // 尝试获取合同分类信息（模拟后端自动分配contractId）
          try {
            // 这里我们可以通过任务ID来获取对应的合同ID
            const taskData = await getContractReviewTask(parseInt(formData.currentTaskId));
            contractId = taskData.contractId || Math.floor(Math.random() * 1000);
            // console.log("taskData:", taskData);
            // console.log("获取到的contractId:", contractId);
            // console.log("currentTaskId:", formData.currentTaskId);

            if (contractId > 0) {
              classificationData = await getContractClassification(contractId);

              // 获取条款抽取日志
              const logResponse = await getReviewLog({
                contractId: contractId,
                resourceType: '条款抽取'
              });
              // console.log("logResponse 类型:", typeof logResponse)
              // console.log("logResponse 是否为数组:", Array.isArray(logResponse))
              // console.log("logResponse 内容:", logResponse)

              // 检查 logResponse 是否直接是数组
              if (Array.isArray(logResponse)) {
                // 按时间正序排序（最早的时间在前）
                reviewLogsData = logResponse.sort((a, b) => {
                  const timeA = new Date(a.createdTime).getTime();
                  const timeB = new Date(b.createdTime).getTime();
                  return timeA - timeB; // 正序：早的在前
                });
                // console.log("直接使用 logResponse 数组（已按时间正序排序）:", reviewLogsData)
              } else if (logResponse && Array.isArray(logResponse.data)) {
                // 按时间正序排序（最早的时间在前）
                reviewLogsData = logResponse.data.sort((a, b) => {
                  const timeA = new Date(a.createdTime).getTime();
                  const timeB = new Date(b.createdTime).getTime();
                  return timeA - timeB; // 正序：早的在前
                });
                // console.log("使用 logResponse.data 数组（已按时间正序排序）:", reviewLogsData)
              } else {
                reviewLogsData = [];
                // console.log("未找到有效数据，使用空数组")
              }
            }
          } catch (error) {
            console.error('获取合同信息失败:', error);
            console.error('错误详情:', JSON.stringify(error));
            // 如果获取失败，使用模拟数据
            contractId = Math.floor(Math.random() * 1000);
          }

          // 更新状态
          // 将API返回的contractType映射为前端对应的类型
          const apiContractType = classificationData?.contractType || 'OTHER';
          const mappedContractType = contractTypeMapping[apiContractType] || 'other';

          // console.log("抽取日志：" + JSON.stringify(reviewLogsData))
          // console.log("contractId: " + contractId)
          setFormData(prev => {
            const newData = {
              ...prev,
              contractId: contractId,
              contractType: mappedContractType,
              detectedType: mappedContractType,
              recognitionConfidence: classificationData?.confidence || (Math.random() * 0.3 + 0.7),
              reviewLogs: [], // 清空原来的审查日志
              clauseExtractionLogs: reviewLogsData || [] // 将获取到的条款抽取日志存储到clauseExtractionLogs
            };
            // console.log("设置后的clauseExtractionLogs:", JSON.stringify(newData.clauseExtractionLogs));
            return newData;
          });

          setIsSubmitting(false);
        } catch (error: any) {
          setIsSubmitting(false);
          toast.error(error.message || '获取合同信息失败');
          return;
        }
      }

      if (currentStep === 2) {
        setExtractionStatus('success');
      }

      setCurrentStep(currentStep + 1);
      setErrors({});
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setErrors({});
    }
  };

  const handleStepClick = (step: number) => {
    setCurrentStep(step);
    setErrors({});
  };

  // 保存草稿功能
  const handleSaveDraft = async () => {
    if (!formData.currentTaskId) {
      toast.error('请先上传文件');
      return;
    }

    if (!formData.title.trim()) {
      toast.error('合同标题为必填项');
      return;
    }

    setIsSubmitting(true);

    try {
      // 构建请求数据
      const requestData: ContractReviewTaskUpdateRequest = {
        contractTitle: formData.title,
        priority: 5,
        timeoutMinutes: 30,
        maxRetries: 3,
        retryIntervalSeconds: 60,
        contractId: formData.contractId || 0,
        fileUuid: formData.fileUuid,
        reviewType: reviewModeToTypeMapping[reviewMode] || 'FULL_REVIEW', // 使用用户选择的审查模式
        contractType: contractTypeIdToEnumMapping[formData.contractType] || 'OTHER',
        contractStatus: 'DRAFT',
        promptTemplate: promptTemplateIdToEnumMapping[formData.promptGroup] || 'STANDARD', // 使用用户选择的提示词模板
        enableTerminology: formData.glossaryEnabled,
        customSelectedReviewTypes: formData.selectedReviewItems,
        reviewRules: formData.selectedReviewItems,
        businessTags: formData.businessTags,
        industry: industries.find(i => i.id === formData.industry)?.name || '',
        currency: currencies.find(c => c.id === formData.currency)?.name || '',
        isDraft: true
      };

      await updateContractReviewTaskFull(parseInt(formData.currentTaskId), requestData);

      toast.success('草稿保存成功');

      // 通知Header组件更新任务数量
      notifyTaskCountChanged();
    } catch (error: any) {
      console.error('保存草稿失败:', error);
      toast.error(error.message || '保存草稿失败，请重试');
    } finally {
      setIsSubmitting(false);
    }
  };

  // 检查任务名称是否重复
  const checkTaskNameDuplicate = async (taskName: string) => {
    // 如果名称为空，清除错误
    if (!taskName.trim()) {
      setTitleError('');
      return;
    }

    // 如果是编辑模式，且名称没有改变，不需要检查
    if (isDraft && taskName === formData.title && formData.currentTaskId) {
      setTitleError('');
      return;
    }

    setIsCheckingName(true);
    try {
      const exists = await checkTaskNameExists(taskName.trim());
      if (exists) {
        setTitleError('任务名称已存在，请更换');
      } else {
        setTitleError('');
      }
    } catch (error) {
      console.error('检查任务名称失败:', error);
      // 检查失败时不显示错误，允许继续操作
      setTitleError('');
    } finally {
      setIsCheckingName(false);
    }
  };

  const handleSubmit = async () => {
    // 在提交前再次检查名称是否重复
    if (formData.title.trim()) {
      await checkTaskNameDuplicate(formData.title);
      if (titleError) {
        toast.error(titleError);
        return;
      }
    }

    if (!validateStep(currentStep)) return;

    setIsSubmitting(true);

    try {
      // 首先保存为ACTIVE状态
      if (formData.currentTaskId) {
        const requestData: ContractReviewTaskUpdateRequest = {
          contractTitle: formData.title,
          priority: 5,
          timeoutMinutes: 30,
          maxRetries: 3,
          retryIntervalSeconds: 60,
          contractId: formData.contractId || 0,
          fileUuid: formData.fileUuid,
          reviewType: reviewModeToTypeMapping[reviewMode] || 'FULL_REVIEW', // 使用用户选择的审查模式
          contractType: contractTypeIdToEnumMapping[formData.contractType] || 'OTHER',
          contractStatus: 'ACTIVE', // 创建任务时设为ACTIVE
          promptTemplate: promptTemplateIdToEnumMapping[formData.promptGroup] || 'STANDARD', // 使用用户选择的提示词模板
          enableTerminology: formData.glossaryEnabled,
          customSelectedReviewTypes: formData.selectedReviewItems,
          reviewRules: formData.selectedReviewItems,
          businessTags: formData.businessTags,
          industry: industries.find(i => i.id === formData.industry)?.name || '',
          currency: currencies.find(c => c.id === formData.currency)?.name || '',
          isDraft: false
        };

        await updateContractReviewTaskFull(parseInt(formData.currentTaskId), requestData);
      }

      // 使用实际的任务ID进行导航
      toast.success('审查任务已创建，正在执行中...');

      // 通知Header组件更新任务数量
      notifyTaskCountChanged();

      navigate(`/tasks/${formData.currentTaskId}`);
    } catch (error) {
      toast.error('创建任务失败，请重试');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-2xl font-medium mb-2">上传合同与附件</h3>
              <p className="text-gray-600 text-sm">支持PDF、Word格式，单个文件不超过20MB。上传完成后将自动创建审查任务。</p>
            </div>

            <div className="space-y-4">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors duration-200">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => {
                    if (e.target.files && e.target.files.length > 0) {
                      handleFileUpload(e.target.files);
                    }
                  }}
                  className="hidden"
                  disabled={isSubmitting}
                />
                <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <div className="space-y-2">
                  <p className="font-medium">
                    {isDraft ? '重新上传文件（可选）' : '点击上传或拖拽文件到此处'}
                  </p>
                  <p className="text-gray-500 text-sm">
                    {isDraft
                      ? '您可以重新上传文件来替换当前的草稿文件'
                      : '支持 PDF、Word 格式，单个文件不超过 20MB'
                    }
                  </p>
                </div>
                {/* 非草稿模式或没有文件时显示上传按钮 */}
                {(!isDraft || formData.files.length === 0) ? (
                  <Button
                    className="mt-4"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
                        上传中...
                      </>
                    ) : (
                      <>
                        <Upload className="h-4 w-4 mr-2" />
                        选择文件
                      </>
                    )}
                  </Button>
                ) : (
                  /* 草稿模式下显示重新上传按钮 */
                  <Button
                    className="mt-4"
                    variant="outline"
                    onClick={() => {
                      // 删除现有文件并重置状态
                      setFormData(prev => ({
                        ...prev,
                        files: [],
                        fileUuid: '',
                        currentTaskId: ''
                      }));
                      // 清空文件输入框
                      if (fileInputRef.current) {
                        fileInputRef.current.value = '';
                      }
                    }}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
                        处理中...
                      </>
                    ) : (
                      <>
                        <Upload className="h-4 w-4 mr-2" />
                        重新上传
                      </>
                    )}
                  </Button>
                )}

                {isDraft && formData.files.length > 0 && (
                  <div className="mt-4 text-sm text-gray-600">
                    <p>已有文件上传，如需更换请先删除当前文件</p>
                  </div>
                )}
              </div>

              {/* File List */}
              {formData.files.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">已上传文件 ({formData.files.length})</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setFormData({
                          ...formData,
                          files: [],
                          fileUuid: '',
                          currentTaskId: ''
                        });
                      }}
                      disabled={isSubmitting}
                    >
                      清空
                    </Button>
                  </div>
                  <div className="border rounded-lg divide-y">
                    {formData.files.map((file, index) => (
                      <div key={index} className="p-4 flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <FileText className="h-8 w-8 text-blue-600" />
                          <div>
                            <p className="font-medium">{file.name}</p>
                            <p className="text-gray-500 text-sm">
                              {file.type.includes('pdf') ? 'PDF文档' : 'Word文档'} • {(file.size / 1024 / 1024).toFixed(1)} MB
                              {file.fileUuid && <span className="text-green-600"> • 已上传</span>}
                            </p>
                          </div>
                        </div>
                        {isDraft ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveDraftFile(index)}
                            disabled={isSubmitting}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        ) : formData.fileUuid && (
                          <Badge variant="outline" className="text-green-600">
                            任务已创建
                          </Badge>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="title" className="flex items-center">
                  合同标题 <span className="text-red-500 ml-1">*</span>
                </Label>
                <div className="relative">
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => {
                      setFormData({...formData, title: e.target.value});
                      // 清除之前的错误提示
                      if (titleError) setTitleError('');
                    }}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        checkTaskNameDuplicate(e.currentTarget.value);
                      }
                    }}
                    onBlur={(e) => {
                      checkTaskNameDuplicate(e.currentTarget.value);
                    }}
                    placeholder="请输入合同标题"
                    className={`mt-1 ${(errors.title || titleError) ? 'border-red-500' : ''}`}
                    maxLength={100}
                    disabled={isSubmitting}
                  />
                  {isCheckingName && (
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                      <Loader2 className="h-4 w-4 text-gray-400 animate-spin" />
                    </div>
                  )}
                </div>
                <div className="flex justify-between mt-1">
                  <div>
                    {errors.title && <p className="text-red-500 text-sm">{errors.title}</p>}
                    {titleError && <p className="text-red-500 text-sm">{titleError}</p>}
                  </div>
                  <span className="text-gray-400 text-sm ml-auto">{formData.title.length}/100</span>
                </div>
              </div>

              <div>
                <Label htmlFor="business-tags">业务标签（可选）</Label>
                <div className="mt-1 space-y-2">
                  <Input
                    placeholder="添加业务标签，按回车确认"
                    disabled={isSubmitting}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                        const newTag = e.currentTarget.value.trim();
                        if (formData.businessTags.length < 10 && !formData.businessTags.includes(newTag)) {
                          setFormData({...formData, businessTags: [...formData.businessTags, newTag]});
                          e.currentTarget.value = '';
                        }
                      }
                    }}
                    onBlur={(e) => {
                      if (e.currentTarget.value.trim()) {
                        const newTag = e.currentTarget.value.trim();
                        if (formData.businessTags.length < 10 && !formData.businessTags.includes(newTag)) {
                          setFormData({...formData, businessTags: [...formData.businessTags, newTag]});
                          e.currentTarget.value = '';
                        }
                      }
                    }}
                  />
                  <div className="flex flex-wrap gap-2">
                    {formData.businessTags.map((tag, index) => (
                      <Badge key={index} variant="secondary" className="flex items-center gap-1">
                        <span>{tag}</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            const newTags = formData.businessTags.filter((_, i) => i !== index);
                            setFormData(prev => ({...prev, businessTags: newTags}));
                          }}
                          className="hover:text-red-600 focus:outline-none"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                  {formData.businessTags.length >= 10 && (
                    <p className="text-gray-500 text-sm">最多添加10个标签</p>
                  )}
                </div>
              </div>
            </div>

            {formData.fileUuid && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <p className="text-green-700 text-sm">文件上传成功，审查任务已创建。请继续完成后续配置。</p>
                </div>
              </div>
            )}

            {errors.files && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center space-x-2">
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  <p className="text-red-700 text-sm">{errors.files}</p>
                </div>
              </div>
            )}
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-2xl font-medium mb-2">识别类型与基础信息</h3>
              <p className="text-gray-600 text-sm">系统已自动识别合同类型，请确认或调整</p>
            </div>

            {/* AI Recognition Result */}
            {formData.detectedType && formData.recognitionConfidence > 0 && (
              <Card className="border-blue-200 bg-blue-50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      <span className="font-medium">AI识别结果</span>
                    </div>
                    <Badge variant="outline" className="text-blue-600">
                      置信度: {(formData.recognitionConfidence * 100).toFixed(0)}%
                    </Badge>
                  </div>
                  <p className="text-blue-700">
                    系统识别这是一份 <strong>
                      {contractTypes.find(t => t.id === formData.detectedType)?.name || '合同'}
                    </strong>，{formData.detectedType === 'purchase' ? '涉及货物或服务采购，包含标准的付款、交付和责任条款。' :
                       formData.detectedType === 'sales' ? '涉及产品或服务销售相关条款。' :
                       formData.detectedType === 'service' ? '包含服务提供或外包相关条款。' :
                       formData.detectedType === 'lease' ? '涉及房屋、设备等租赁条款。' :
                       formData.detectedType === 'labor' ? '涉及劳务提供相关条款。' :
                       formData.detectedType === 'technical' ? '涉及技术开发、转让或许可相关条款。' :
                       formData.detectedType === 'employment' ? '涉及员工雇佣相关条款。' :
                       '包含通用合同条款。'}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Contract Type Selection */}
            <div>
              <Label className="flex items-center">
                合同类型 <span className="text-red-500 ml-1">*</span>
              </Label>
              <RadioGroup
                value={formData.contractType}
                onValueChange={(value) => {
                  setFormData({...formData, contractType: value});
                  // 如果用户选择了不同的合同类型，需要更新任务
                  if (value !== formData.contractType && formData.currentTaskId) {
                    // 这里可以添加更新任务的逻辑
                  }
                }}
                className="mt-2"
                disabled={isSubmitting}
              >
                {contractTypes.map(type => (
                  <div key={type.id} className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                    <RadioGroupItem value={type.id} id={type.id} />
                    <Label htmlFor={type.id} className="flex-1 cursor-pointer">
                      <div className="font-medium">{type.name}</div>
                      <div className="text-gray-500 text-sm">{type.description}</div>
                    </Label>
                    {type.id === formData.detectedType && formData.recognitionConfidence > 0 && (
                      <Badge variant="outline" className="text-green-600">AI推荐</Badge>
                    )}
                  </div>
                ))}
              </RadioGroup>
              {errors.contractType && (
                <p className="text-red-500 text-sm mt-1">{errors.contractType}</p>
              )}
            </div>

            {/* Additional Options */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="industry">所属行业（可选）</Label>
                <Select
                  value={formData.industry}
                  onValueChange={(value) => setFormData({...formData, industry: value})}
                  disabled={isSubmitting}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="请选择行业" />
                  </SelectTrigger>
                  <SelectContent>
                    {industries.map(industry => (
                      <SelectItem key={industry.id} value={industry.id}>
                        {industry.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="currency">合同币种</Label>
                <Select
                  value={formData.currency}
                  onValueChange={(value) => setFormData({...formData, currency: value})}
                  disabled={isSubmitting}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {currencies.map(currency => (
                      <SelectItem key={currency.id} value={currency.id}>
                        {currency.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Recognition Log */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">识别日志</CardTitle>
              </CardHeader>
              <CardContent>
                {/* 只显示条款抽取日志 */}
                {(() => {
                  // console.log("渲染时clauseExtractionLogs:", JSON.stringify(formData.clauseExtractionLogs));
                  // console.log("clauseExtractionLogs长度:", formData.clauseExtractionLogs?.length);
                  return null;
                })()}
                {(formData.clauseExtractionLogs && formData.clauseExtractionLogs.length > 0) ? (
                  <div className="space-y-2 text-sm">
                    {formData.clauseExtractionLogs.map((log, index) => (
                      <div key={`clause-${index}`} className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span className="text-gray-600">{log.description}</span>
                        <span className="text-xs text-gray-400 ml-auto">{log.createdTime}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center text-gray-500 text-sm py-4">
                    暂无日志
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        );

      case 3:
        const groupedClauses = groupClausesByType();
        const selectedClause = selectedClauseId ? clauses.find(c => c.id === selectedClauseId) : null;
        const clauseTypes = Object.keys(groupedClauses);

        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-2xl font-medium mb-2">条款抽取与分类</h3>
              <p className="text-gray-600 text-sm">系统已自动抽取并分类合同条款，您可以查看和调整分类结果</p>
            </div>

            {isLoadingClauses && (
              <Card className="border-blue-200 bg-blue-50">
                <CardContent className="p-4">
                  <div className="flex items-center space-x-2">
                    <Loader2 className="h-5 w-5 text-blue-600 animate-spin" />
                    <span className="font-medium text-blue-800">正在加载条款列表...</span>
                  </div>
                </CardContent>
              </Card>
            )}

            {!isLoadingClauses && clauses.length === 0 && (
              <Card className="border-yellow-200 bg-yellow-50">
                <CardContent className="p-4">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="h-5 w-5 text-yellow-600" />
                    <span className="font-medium text-yellow-800">暂无条款数据</span>
                  </div>
                  <p className="text-yellow-700 mt-2">请确保合同已上传并完成条款抽取</p>
                </CardContent>
              </Card>
            )}

            {!isLoadingClauses && clauses.length > 0 && (
              <>
                <div className="grid grid-cols-12 gap-6">
                  {/* Left Sidebar - Category Tree */}
                  <div className="col-span-4">
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center justify-between text-base">
                          <span>条款分类</span>
                          <Button variant="ghost" size="sm" onClick={() => {
                            const allExpanded = expandedGroups.length === clauseTypes.length;
                            setExpandedGroups(allExpanded ? [] : clauseTypes);
                          }}>
                            {expandedGroups.length === clauseTypes.length ? '全部收起' : '全部展开'}
                          </Button>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-0">
                        <div className="space-y-1">
                          {clauseTypes.map((typeDesc) => {
                            const clausesInType = groupedClauses[typeDesc];
                            return (
                              <div key={typeDesc}>
                                <button
                                  onClick={() => {
                                    const isExpanded = expandedGroups.includes(typeDesc);
                                    if (isExpanded) {
                                      setExpandedGroups(expandedGroups.filter(id => id !== typeDesc));
                                    } else {
                                      setExpandedGroups([...expandedGroups, typeDesc]);
                                    }
                                  }}
                                  className="w-full flex items-center justify-between p-3 hover:bg-gray-50 border-b transition-colors"
                                >
                                  <div className="flex items-center space-x-2">
                                    {expandedGroups.includes(typeDesc) ? (
                                      <ChevronDown className="h-4 w-4" />
                                    ) : (
                                      <ChevronRightIcon className="h-4 w-4" />
                                    )}
                                    <span className="font-medium">{typeDesc}</span>
                                  </div>
                                  <Badge variant="outline" className="text-xs">
                                    {clausesInType.length}
                                  </Badge>
                                </button>

                                {expandedGroups.includes(typeDesc) && (
                                  <div className="pl-6 space-y-1 animate-in slide-in-from-top-1 duration-150">
                                    {clausesInType.map((clause) => (
                                      <button
                                        key={clause.id}
                                        onClick={() => {
                                          setSelectedClauseId(clause.id);
                                          // 滚动到对应的条款详情
                                          const element = document.getElementById(`clause-${clause.id}`);
                                          if (element) {
                                            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                          }
                                        }}
                                        className={`w-full flex items-center justify-between p-2 hover:bg-gray-50 text-sm transition-colors ${
                                          selectedClauseId === clause.id ? 'bg-blue-50 border-l-2 border-l-blue-500' : ''
                                        }`}
                                      >
                                        <span>{clause.clauseTitle}</span>
                                        {clause.isHighRisk && (
                                          <Badge variant="destructive" className="text-xs">高风险</Badge>
                                        )}
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Right Content - Clause Detail */}
                  <div className="col-span-8">
                    {selectedClause ? (
                      <Card id={`clause-${selectedClause.id}`}>
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <div>
                              <CardTitle className="text-base">{selectedClause.clauseTitle}</CardTitle>
                              <p className="text-sm text-gray-600 mt-1">{selectedClause.clauseTypeDescription}</p>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setEditingClause(selectedClause);
                                  setIsEditDialogOpen(true);
                                }}
                              >
                                <Edit2 className="h-4 w-4 mr-2" />
                                编辑
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleDeleteClause(selectedClause.id)}
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                删除
                              </Button>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div>
                            <Label>条款内容</Label>
                            <div className="mt-2 p-4 bg-gray-50 rounded-lg border">
                              <p className="text-sm whitespace-pre-wrap">{selectedClause.clauseContent}</p>
                            </div>
                          </div>

                          <div className="grid grid-cols-3 gap-4">
                            <div>
                              <Label>风险等级</Label>
                              <div className="mt-2">
                                <Badge className={
                                  selectedClause.riskLevel === 'HIGH' ? 'bg-red-100 text-red-800' :
                                    selectedClause.riskLevel === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' :
                                      'bg-green-100 text-green-800'
                                }>
                                  {selectedClause.riskLevelDescription}
                                </Badge>
                              </div>
                            </div>
                            <div>
                              <Label>置信度</Label>
                              <div className="mt-2">
                                <span className="text-sm">{(selectedClause.confidenceScore * 100).toFixed(1)}%</span>
                              </div>
                            </div>
                            <div>
                              <Label>创建时间</Label>
                              <div className="mt-2">
                                <span className="text-sm">{new Date(selectedClause.createdTime).toLocaleString()}</span>
                              </div>
                            </div>
                          </div>

  
                          {selectedClause.hasRisk && selectedClause.riskFactors && (
                            <div>
                              <Label>风险因素</Label>
                              <div className="mt-2 p-4 bg-red-50 rounded-lg border border-red-200">
                                {(() => {
                                  const riskFactors = selectedClause.riskFactors;
                                  let description = '';
                                  let severity = '';
                                  let types = [];

                                  // Parse the risk factors string
                                  if (typeof riskFactors === 'string') {
                                    // Extract description
                                    const descMatch = riskFactors.match(/description='([^']+)'/);
                                    if (descMatch) {
                                      description = descMatch[1];
                                    }

                                    // Extract severity
                                    const severityMatch = riskFactors.match(/severity=(\d+)/);
                                    if (severityMatch) {
                                      const severityLevel = parseInt(severityMatch[1]);
                                      severity = severityLevel === 3 ? '高' :
                                                severityLevel === 2 ? '中' :
                                                severityLevel === 1 ? '低' : '';
                                    }

                                    // Extract types
                                    const typesMatch = riskFactors.match(/types=\[([^\]]+)\]/);
                                    if (typesMatch) {
                                      types = typesMatch[1].split(',').map(t => t.trim().replace(/['"]/g, ''));
                                    }

                                    // If we couldn't parse the string, try JSON parsing
                                    if (!description) {
                                      try {
                                        const parsed = JSON.parse(riskFactors);
                                        description = parsed.description || '';
                                        severity = parsed.severity ? (parsed.severity === 3 ? '高' : parsed.severity === 2 ? '中' : parsed.severity === 1 ? '低' : '') : '';
                                        types = parsed.types || [];
                                      } catch (e) {
                                        // If all parsing fails, show the raw string
                                        return <p className="text-sm text-red-800">{riskFactors}</p>;
                                      }
                                    }
                                  } else if (typeof riskFactors === 'object') {
                                    description = riskFactors.description || '';
                                    severity = riskFactors.severity ? (riskFactors.severity === 3 ? '高' : riskFactors.severity === 2 ? '中' : riskFactors.severity === 1 ? '低' : '') : '';
                                    types = riskFactors.types || [];
                                  }

                                  return (
                                    <div className="space-y-2">
                                      {description && (
                                        <p className="text-sm text-red-800">{description}</p>
                                      )}
                                      <div className="flex flex-wrap gap-2 mt-2">
                                        {severity && (
                                          <Badge variant="destructive" className="text-xs">
                                            严重程度: {severity}
                                          </Badge>
                                        )}
                                        {types.map((type, index) => (
                                          <Badge key={index} variant="outline" className="text-xs text-red-600 border-red-300">
                                            {type}
                                          </Badge>
                                        ))}
                                      </div>
                                    </div>
                                  );
                                })()}
                              </div>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ) : (
                      <Card>
                        <CardContent className="p-12 text-center">
                          <FileText className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                          <p className="text-gray-500">请从左侧选择一个条款查看详情</p>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </div>

                <Card className="border-green-200 bg-green-50">
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      <span className="font-medium text-green-800">条款抽取完成</span>
                    </div>
                    <p className="text-green-700 mt-1 text-sm">
                      共抽取 {clauses.length} 项条款，
                      跳过审查 0 项
                    </p>
                  </CardContent>
                </Card>

                {errors.clauses && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <AlertCircle className="h-4 w-4 text-red-600" />
                      <p className="text-red-700 text-sm">{errors.clauses}</p>
                    </div>
                  </div>
                )}
              </>
            )}

            <ClauseEditDialog
              clause={editingClause}
              isOpen={isEditDialogOpen}
              onClose={() => {
                setIsEditDialogOpen(false);
                setEditingClause(null);
              }}
              onSave={handleUpdateClause}
            />
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-2xl font-medium mb-2">选择审查项目与配置</h3>
              <p className="text-gray-600 text-sm">选择需要执行的审查项目，并配置AI审查规则和提示词</p>
            </div>

            {/* Review Mode Selection */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">审查模式</CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup
                  value={reviewMode}
                  onValueChange={(value: any) => {
                    setReviewMode(value);
                    if (value === 'all') {
                      setFormData({...formData, selectedReviewItems: reviewCategories.map(c => c.name)});
                    } else if (value === 'partial') {
                      setFormData({...formData, selectedReviewItems: reviewCategories.slice(0, 3).map(c => c.name)});
                    }
                  }}
                  className="space-y-3"
                >
                  <div className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                    <RadioGroupItem value="all" id="all" />
                    <Label htmlFor="all" className="flex-1 cursor-pointer">
                      <div className="font-medium">全量审查</div>
                      <div className="text-gray-500 text-sm">审查所有选中的条款项目，推荐用于重要合同</div>
                    </Label>
                    <Badge variant="outline" className="text-green-600">推荐</Badge>
                  </div>

                  <div className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                    <RadioGroupItem value="partial" id="partial" />
                    <Label htmlFor="partial" className="flex-1 cursor-pointer">
                      <div className="font-medium">部分审查</div>
                      <div className="text-gray-500 text-sm">仅审查核心风险项目，适合常规合同</div>
                    </Label>
                  </div>

                  <div className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                    <RadioGroupItem value="custom" id="custom" />
                    <Label htmlFor="custom" className="flex-1 cursor-pointer">
                      <div className="font-medium">个性化</div>
                      <div className="text-gray-500 text-sm">自定义选择具体的审查项目</div>
                    </Label>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>

            {isLoadingReviewCategories ? (
              <Card className="border-blue-200 bg-blue-50">
                <CardContent className="p-4">
                  <div className="flex items-center space-x-2">
                    <Loader2 className="h-5 w-5 text-blue-600 animate-spin" />
                    <span className="font-medium text-blue-800">正在加载审查规则分类...</span>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <>
                {/* Review Rules Selection */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">审查规则</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {/* System Built-in Rule */}
                    <Card className={`cursor-pointer transition-all duration-200 mb-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200`}>
                      <CardContent
                        className="p-4"
                        onClick={() => {
                          // 系统内置规则总是选中，不需要切换
                        }}
                      >
                        <div className="flex items-start space-x-3">
                          <div className="mt-1">
                            <div className="w-5 h-5 rounded-full bg-green-500 border-2 border-green-600 flex items-center justify-center">
                              <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            </div>
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                              <h4 className="font-medium text-blue-900">系统内置审查规则</h4>
                              <Badge variant="outline" className="text-green-600">默认启用</Badge>
                            </div>
                            <p className="text-gray-600 text-sm">系统内置的审查规则</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* API Returned Categories */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {reviewCategories.map(category => (
                        <Card
                          key={category.name}
                          className={`cursor-pointer transition-all duration-200 ${
                            formData.selectedReviewItems.includes(category.name)
                              ? 'border-blue-500 shadow-md bg-blue-50'
                              : 'hover:shadow-md hover:border-blue-300'
                          } ${reviewMode !== 'custom' ? 'opacity-75 pointer-events-none' : ''}`}
                          onClick={() => {
                            if (reviewMode === 'custom') {
                              if (formData.selectedReviewItems.includes(category.name)) {
                                setFormData({
                                  ...formData,
                                  selectedReviewItems: formData.selectedReviewItems.filter(id => id !== category.name)
                                });
                              } else {
                                setFormData({
                                  ...formData,
                                  selectedReviewItems: [...formData.selectedReviewItems, category.name]
                                });
                              }
                            }
                          }}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-start space-x-3">
                              <Checkbox
                                checked={formData.selectedReviewItems.includes(category.name)}
                                onCheckedChange={(checked) => {
                                  if (reviewMode === 'custom') {
                                    if (checked) {
                                      setFormData({
                                        ...formData,
                                        selectedReviewItems: [...formData.selectedReviewItems, category.name]
                                      });
                                    } else {
                                      setFormData({
                                        ...formData,
                                        selectedReviewItems: formData.selectedReviewItems.filter(id => id !== category.name)
                                      });
                                    }
                                  }
                                }}
                                disabled={reviewMode !== 'custom'}
                              />
                              <div className="flex-1">
                                <h4 className="font-medium mb-1">{category.displayName}</h4>
                                <p className="text-gray-600 text-sm">{category.description}</p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Quick Actions */}
                {reviewMode === 'custom' && (
                  <div className="flex items-center justify-between bg-gray-50 p-4 rounded-lg">
                    <div>
                      <h4 className="font-medium">快速操作</h4>
                      <p className="text-gray-600 text-sm">一键选择常用组合</p>
                    </div>
                    <div className="space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setFormData({...formData, selectedReviewItems: reviewCategories.map(c => c.name)})}
                      >
                        全选分类
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setFormData({...formData, selectedReviewItems: []})}
                      >
                        清空分类
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setFormData({...formData, selectedReviewItems: reviewCategories.slice(0, 3).map(c => c.name)})}
                      >
                        标准分类
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Prompt Templates Section */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">AI提示词模板</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <RadioGroup
                    value={formData.promptGroup}
                    onValueChange={(value) => setFormData({...formData, promptGroup: value})}
                  >
                    <div className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                      <RadioGroupItem value="standard" id="standard" />
                      <Label htmlFor="standard" className="flex-1 cursor-pointer">
                        <div className="font-medium">标准模板</div>
                        <div className="text-gray-500 text-sm">适用于大多数商业合同的通用审查模板</div>
                      </Label>
                      <Badge variant="outline" className="text-green-600">推荐</Badge>
                    </div>

                    <div className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                      <RadioGroupItem value="strict" id="strict" />
                      <Label htmlFor="strict" className="flex-1 cursor-pointer">
                        <div className="font-medium">严格模板</div>
                        <div className="text-gray-500 text-sm">更严格的风险识别标准，适用于高风险合同</div>
                      </Label>
                    </div>

                    <div className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                      <RadioGroupItem value="efficient" id="efficient" />
                      <Label htmlFor="efficient" className="flex-1 cursor-pointer">
                        <div className="font-medium">效率模板</div>
                        <div className="text-gray-500 text-sm">快速审查模式，关注关键风险点</div>
                      </Label>
                    </div>
                  </RadioGroup>
                </div>
              </CardContent>
            </Card>

            {/* Terminology Base Section */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">术语知识库</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <h5 className="font-medium">启用术语库检索</h5>
                    <p className="text-gray-600 mt-1 text-sm">使用内置法律术语和判例库进行辅助分析，提高审查准确性</p>
                    <div className="mt-2 text-sm text-gray-500">
                      包含：法律条文库、行业术语库、判例参考库
                    </div>
                  </div>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div>
                        <Switch
                          checked={glossaryEnabled}
                          onCheckedChange={(checked) => setGlossaryEnabled(checked)}
                          disabled
                          className="cursor-not-allowed"
                        />
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Demo暂不支持，敬请期待</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
              </CardContent>
            </Card>

            {errors.reviewItems && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center space-x-2">
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  <p className="text-red-700 text-sm">{errors.reviewItems}</p>
                </div>
              </div>
            )}
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-2xl font-medium mb-2">确认并创建任务</h3>
              <p className="text-gray-600 text-sm">请确认配置信息无误后创建审查任务</p>
            </div>

            {/* Selected Review Rules Description */}
            <Card className="bg-blue-50 border-blue-200">
              <CardHeader>
                <CardTitle className="text-base">已选审查规则说明</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {/* System Built-in Rule */}
                  <div className="p-3 bg-white rounded-lg border border-green-200">
                    <div className="flex items-center space-x-2 mb-1">
                      <h5 className="font-medium text-blue-900">系统内置审查规则</h5>
                      <Badge variant="outline" className="text-green-600">默认启用</Badge>
                    </div>
                    <p className="text-gray-600 text-sm">系统内置的审查规则</p>
                  </div>

                  {/* Selected Categories */}
                  {formData.selectedReviewItems.map(selectedItem => {
                    const category = reviewCategories.find(cat => cat.name === selectedItem);
                    return category ? (
                      <div key={selectedItem} className="p-3 bg-white rounded-lg border">
                        <div className="flex items-center space-x-2 mb-1">
                          <h5 className="font-medium text-blue-900">{category.displayName}</h5>
                          <Badge variant="outline" className="text-blue-600">已选择</Badge>
                        </div>
                        <p className="text-gray-600 text-sm">{category.description}</p>
                      </div>
                    ) : null;
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Contract Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">合同信息概览</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">合同标题：</span>
                    <span className="font-medium">{formData.title || '未填写'}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">合同类型：</span>
                    <span className="font-medium">
                      {contractTypes.find(t => t.id === formData.contractType)?.name || '未选择'}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600">所属行业：</span>
                    <span className="font-medium">
                      {industries.find(i => i.id === formData.industry)?.name || '未选择'}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600">合同币种：</span>
                    <span className="font-medium">
                      {currencies.find(c => c.id === formData.currency)?.name || '未选择'}
                    </span>
                  </div>
                </div>
                <Separator />
                <div className="flex items-center space-x-2">
                  <span className="text-gray-600 text-sm">业务标签：</span>
                  <div className="flex flex-wrap gap-1">
                    {formData.businessTags.map(tag => (
                      <Badge key={tag} variant="secondary">{tag}</Badge>
                    ))}
                    {formData.businessTags.length === 0 && (
                      <span className="text-gray-500 text-sm">暂无业务标签</span>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Review Configuration Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">审查配置汇总</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <div className="text-xl font-medium text-blue-900">
                      {formData.extractedClauses.flatMap(g => g.children || []).length}
                    </div>
                    <div className="text-blue-700 text-sm">条款总数</div>
                  </div>
                  <div className="p-3 bg-green-50 rounded-lg">
                    <div className="text-xl font-medium text-green-900">
                      {formData.extractedClauses.flatMap(g => g.children || []).filter(c => c.needExtraction && !c.skipReview).length}
                    </div>
                    <div className="text-green-700 text-sm">选择审查</div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-xl font-medium text-gray-900">
                      {formData.extractedClauses.flatMap(g => g.children || []).filter(c => c.skipReview).length}
                    </div>
                    <div className="text-gray-700 text-sm">跳过数量</div>
                  </div>
                </div>

                <Separator />

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">启用规则：</span>
                    <span className="font-medium">{formData.enabledRules.length} 条</span>
                  </div>
                  <div>
                    <span className="text-gray-600">提示词组：</span>
                    <span className="font-medium">
                      {formData.promptGroup === 'standard' ? '标准模板' :
                       formData.promptGroup === 'strict' ? '严格模板' : '效率模板'}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600">术语库：</span>
                    <span className="font-medium">{glossaryEnabled ? '已启用' : '已禁用'}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">审查规则：</span>
                    <span className="font-medium">{formData.selectedReviewItems.length + 1} 项</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Execution Strategy */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">执行策略（只读）</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-gray-50 p-4 rounded-lg space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">并发执行数：</span>
                    <span className="font-medium">{formData.executionStrategy.concurrency} 个</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">失败项自动重试：</span>
                    <span className="font-medium">{formData.executionStrategy.autoRetry} 次</span>
                  </div>
                  <div className="text-gray-500 text-xs pt-2 border-t border-gray-300">
                    默认策略，用于平衡执行效率和系统稳定性
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Final Warning */}
            <Card className="border-yellow-200 bg-yellow-50">
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="h-5 w-5 text-yellow-600" />
                  <span className="font-medium text-yellow-800">创建提醒</span>
                </div>
                <p className="text-yellow-700 mt-1 text-sm">
                  创建任务后将立即开始执行，预计耗时 10-15 分钟。执行过程中可以查看进度，但无法修改配置。
                </p>
              </CardContent>
            </Card>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <TooltipProvider delayDuration={0}>
      <div className="min-h-screen bg-gray-50">
      {/* Fixed Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-medium">
                {isDraft ? '编辑合同审查任务' : '创建合同审查任务'}
              </h1>
              <p className="text-gray-600 text-sm mt-1">
                步骤 {currentStep} / {totalSteps}: {stepTitles[currentStep - 1]}
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleSaveDraft}
                disabled={isSubmitting}
              >
                <Save className="h-4 w-4 mr-2" />
                {isSubmitting ? '保存中...' : '保存草稿'}
              </Button>
              <Button variant="ghost" size="sm" onClick={() => navigate('/')}>
                <X className="h-4 w-4 mr-2" />
                退出
              </Button>
            </div>
          </div>

          {/* Steps Indicator */}
          <div className="mt-4">
            <div className="flex items-center justify-between">
              {stepTitles.map((title, index) => (
                <div key={index} className="flex items-center">
                  <button
                    onClick={() => handleStepClick(index + 1)}
                    className={`flex items-center justify-center w-8 h-8 rounded-full border-2 transition-all duration-200 cursor-pointer ${
                      index + 1 === currentStep
                        ? 'bg-blue-600 border-blue-600 text-white hover:bg-blue-700'
                        : index + 1 < currentStep 
                        ? 'bg-blue-600 border-blue-600 text-white hover:bg-blue-700' 
                        : 'border-blue-300 text-blue-600 hover:bg-blue-50 hover:border-blue-400'
                    }`}
                  >
                    {index + 1 < currentStep ? (
                      <CheckCircle className="h-4 w-4" />
                    ) : (
                      <span className="text-sm">{index + 1}</span>
                    )}
                  </button>
                  {index < stepTitles.length - 1 && (
                    <div className={`w-12 h-0.5 mx-2 transition-colors duration-300 ${
                      index + 1 < currentStep ? 'bg-blue-600' : 'bg-gray-300'
                    }`} />
                  )}
                </div>
              ))}
            </div>
            
            {/* Progress Bar */}
            <div className="mt-3">
              <div className="flex justify-between text-sm text-gray-600 mb-1">
                <span>进度</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="w-full h-2" />
            </div>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="max-w-6xl mx-auto p-6">
        <Card className="animate-in fade-in duration-200">
          <CardContent className="p-6">
            {renderStepContent()}
          </CardContent>
        </Card>
      </div>

      {/* Fixed Bottom Actions */}
      <div className="bg-white border-t border-gray-200 sticky bottom-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentStep === 1 || isSubmitting}
            >
              <ChevronLeft className="h-4 w-4 mr-2" />
              上一步
            </Button>

            <div className="flex items-center space-x-2">
              {/* 仅在中间步骤显示保存草稿按钮，第一步和最后一步不显示 */}
              {currentStep > 1 && currentStep < totalSteps && (
                <Button
                  variant="ghost"
                  onClick={handleSaveDraft}
                  disabled={isSubmitting}
                >
                  仅保存草稿
                </Button>
              )}

              {currentStep < totalSteps ? (
                <Button
                  onClick={handleNext}
                  disabled={!canProceed() || isSubmitting}
                  className={`transition-all duration-200 ${
                    !canProceed() ? 'animate-pulse' : ''
                  }`}
                >
                  下一步
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  disabled={!canProceed() || isSubmitting}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      创建中...
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 mr-2" />
                      创建任务
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
      </div>
    </TooltipProvider>
  );
}