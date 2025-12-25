/**
 * API 服务层 - 智能合同审查平台
 * 
 * 本文件包含所有与后端交互的API函数
 * 
 * 注意：
 * - 配置管理相关API（审查规则、提示词规则、知识库）已集成真实后端，不再使用模拟数据
 * - 其他模块（合同、任务、报告等）当前仍使用模拟数据，便于前端开发和演示
 * - 实际项目中需要将所有模拟数据替换为真实的API调用
 */

import { API_CONFIG, getApiUrl } from '../config';
import http from '../utils/http';

// ==================== 类型定义 ====================

// 文件上传相关类型
export interface FileUploadRequest {
  file: File;
  bucketName?: string;
  privateKey?: string;
  needPreview?: boolean;
}

export interface FileUploadResponse {
  uuid: string;           // 后端返回的是uuid，不是fileUuid
  fileUrl: string;
  fileName: string;
  fileSize?: number;      // 可选字段，实际API返回包含
  fileType?: string;      // 可选字段，实际API返回包含
  isEncrypted?: boolean;  // 可选字段，实际API返回包含
  timestamp?: string;     // 可选字段，实际API返回包含
}

export interface FileInfoResponse {
  uuid: string;
  fileUrl: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  bucketName: string;
  directory: string;
  isEncrypted: boolean;
  createdTime: string;
  updatedTime: string;
}

// 合同分类相关类型
export interface ContractClassificationResponse {
  contractId: number;
  contractType: string;
  contractTypeDisplayName: string;
  confidence: number;
  classificationMethod: string;
  analyzedContent: any;
  fileType: string;
  classificationTime: string;
  success: boolean;
  errorMessage: string;
  fileProcessingStatus: string;
  extendedProperties: any;
}

// 操作日志相关类型
export interface OperationLogQueryRequest {
  contractId?: number;
  extractionId?: number;
  resourceType?: string; // 修正参数名，与后端DTO保持一致
}

export interface OperationLogDTO {
  resourceType: string;
  description: string;
  result: string;
  createdTime: string;
  executionTimeMs?: number; // 执行时间（毫秒）
}

export interface ApiResponseListOperationLogDTO {
  code: number;
  message: string;
  data: OperationLogDTO[];
  timestamp: number;
}

// 合同审查任务相关类型
export interface ContractReviewCreateRequestDto {
  contractTitle: string;
  fileUuid: string;
  contractStatus: string;
}

export interface ContractReviewRequestDto {
  fileUuid: string;
  contractId: number;
  contractTitle: string;
  reviewType?: string;
}

export interface ContractTaskDto {
  id: string;
  status: string;
  fileUuid: string;
  contractId?: number;
  createdTime: string;
}

export interface Contract {
  id: string;
  name: string;
  type: string;
  status: 'draft' | 'uploaded' | 'processing' | 'completed' | 'failed';
  uploadedAt: string;
  fileSize?: number;
  fileName?: string;
  fileUuid?: string;
  contractId?: number;
}

export interface Task {
  id: string;
  contractId: string;
  taskName: string;
  contractTitle: string;
  type: string;
  contractType: string;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'retrying';
  progress: number;
  createdAt: string;
  completedAt?: string;
  riskLevel?: 'high' | 'medium' | 'low';
  clauseCount?: number;
  riskCount?: number;
  fileUuid?: string;
  isDraft?: boolean;
}

export interface TaskDetail extends Task {
  clauses: ReviewClause[];
  statistics: {
    total: number;
    completed: number;
    high: number;
    medium: number;
    low: number;
    noIssue: number;
  };
}

export interface ReviewClause {
  id: string;
  title: string;
  content: string;
  riskLevel: 'high' | 'medium' | 'low' | 'none';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  findings: string[];
  recommendations: string[];
  aiAnalysis?: string;
}

// ==================== 报告相关类型定义 ====================

export type RiskLevel = 'NO_RISK' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' | 
  'no_risk' | 'low' | 'medium' | 'high' | 'critical';
export type FindingType = 'risk' | 'warning' | 'info' | 'suggestion';
export type SectionKind = 'overview' | 'payment' | 'delivery' | 'liability' | 
  'termination' | 'intellectual_property' | 'confidentiality' | 
  'dispute_resolution' | 'general' | 'other' | 
  'RISK_ASSESSMENT' | 'COMPLIANCE_CHECK' | 'CLAUSE_ANALYSIS';
export type EvidenceType = 'rule' | 'analysis' | 'benchmark' | 'knowledge';
export type EvidenceSource = 'system-rules' | 'ai-analysis' | 
  'benchmark-database' | 'legal-knowledge-base' | 
  'industry-standards' | 'project-management-knowledge';

export interface Location {
  page?: number;
  clause?: string;
  line?: number;
}

export interface Finding {
  id: string;
  type: FindingType;
  description: string;
  severity: RiskLevel;
  evidence: string[];
  location?: Location;
  clauseText?: string;
}

export interface ReportSection {
  id: string;
  title: string;
  kind: SectionKind;
  riskLevel: RiskLevel;
  summary: string;
  findings: Finding[];
  recommendations: string[];
}

export interface Statistics {
  totalClauses: number;
  reviewed: number;
  critical: number;
  high: number;
  medium: number;
  low: number;
  noIssue: number;
  keyFindings: string[];
  recommendations: string[];
}

export interface Evidence {
  id: string;
  title: string;
  type: EvidenceType;
  description: string;
  content: string;
  source: EvidenceSource;
  version?: string;
  modelVersion?: string;
  industry?: string;
  sampleSize?: number;
  references?: string[];
  standard?: string;
}

export interface ReportData {
  id: string;
  taskId: number;  // 后端taskId是Long类型
  contractTitle: string;
  riskLevel: RiskLevel;
  summary: string;
  createdAt: string;
  updatedAt: string;
  statistics: Statistics;
  ruleResults: ReportSection[];  // 注意：后端返回字段名是 ruleResults
  evidences: Record<string, Evidence>;  // 证据库，key为证据ID
}

export interface ArticleComparison {
  title: string;
  contractId: string;
  lastModified: string;
  paragraphs: ArticleParagraph[];
}

export interface ArticleParagraph {
  id: string;
  title: string;
  originalContent: string;
  modifiedContent: string;
  hasChanges: boolean;
  changeType: 'modification' | 'none';
  changes: Change[];
  riskPoints: RiskPoint[];
}

export interface Change {
  type: 'add' | 'delete' | 'replace';
  text?: string;
  old?: string;
  new?: string;
  position: number;
}

export interface RiskPoint {
  id: string;
  type: 'high' | 'medium' | 'low';
  description: string;
  position: number;
}

export interface DashboardStats {
  totalContracts: number;
  completedTasks: number;
  pendingTasks: number;
  highRiskContracts: number;
  recentTasks: Task[];
  riskDistribution: {
    high: number;
    medium: number;
    low: number;
  };
}

// ==================== 文件存储相关API ====================

/**
 * 上传文件（UUID模式）
 * @param request 上传请求参数
 * @returns Promise<FileUploadResponse> 上传响应
 */
export async function uploadFileByUuid(request: FileUploadRequest): Promise<FileUploadResponse> {
  if (API_CONFIG.USE_MOCK) {
    // 模拟上传延迟
    await new Promise(resolve => setTimeout(resolve, 2000));

    const uuid = `${Date.now()}-${Math.random().toString(36).substring(2, 10)}`;

    return {
      uuid,                    // 修正字段名
      fileUrl: `${API_CONFIG.BASE_URL}/files/${uuid}`,
      fileName: request.file.name,
      fileSize: request.file.size,
      fileType: request.file.type,
      isEncrypted: false,
      timestamp: new Date().toISOString()
    };
  }

  const formData = new FormData();
  formData.append('file', request.file);
  formData.append('bucketName', request.bucketName || 'contract'); // 修正为 contract
  if (request.privateKey) {
    formData.append('privateKey', request.privateKey);
  }
  if (request.needPreview) {
    formData.append('needPreview', request.needPreview.toString());
  }

  return http.upload<FileUploadResponse>(getApiUrl('/cfs/api/v1/files/uuid/upload'), formData);
}

/**
 * 查询文件信息（UUID模式）
 * @param fileUuid 文件UUID
 * @returns Promise<FileInfoResponse> 文件信息
 */
export async function queryFileByUuid(fileUuid: string): Promise<FileInfoResponse> {
  if (API_CONFIG.USE_MOCK) {
    // 模拟查询延迟
    await new Promise(resolve => setTimeout(resolve, 300));

    return {
      uuid: fileUuid,
      fileUrl: `${API_CONFIG.BASE_URL}/files/${fileUuid}`,
      fileName: '示例合同.pdf',
      fileSize: 1024000,
      fileType: 'application/pdf',
      bucketName: 'contract', // 修正为 contract
      directory: '2024/09/21/uuid',
      isEncrypted: false,
      createdTime: new Date().toISOString(),
      updatedTime: new Date().toISOString()
    };
  }

  return http.get<FileInfoResponse>(getApiUrl(`/cfs/api/v1/files/uuid/query?fileUuid=${fileUuid}`));
}

/**
 * 下载文件（UUID模式）
 * @param fileUuid 文件UUID
 * @param privateKey 解密私钥（可选）
 * @returns Promise<Blob> 文件数据
 */
export async function downloadFileByUuid(fileUuid: string, privateKey?: string): Promise<Blob> {
  if (API_CONFIG.USE_MOCK) {
    // 模拟下载延迟
    await new Promise(resolve => setTimeout(resolve, 1000));

    // 模拟返回文件blob
    return new Blob(['模拟PDF文件内容'], { type: 'application/pdf' });
  }

  let url = getApiUrl(`/cfs/api/v1/files/uuid/download?fileUuid=${fileUuid}`);
  if (privateKey) {
    url += `&privateKey=${privateKey}`;
  }

  return http.get<Blob>(url, {
    responseType: 'blob'
  });
}

// ==================== 合同管理相关API ====================

/**
 * 上传合同文件
 * @param file 合同文件
 * @param metadata 合同元数据
 * @returns Promise<Contract> 上传后的合同信息
 */
export async function uploadContract(file: File, metadata: { name: string; type: string }): Promise<Contract> {
  // TODO: 实际实现需要调用真实的文件上传API
  // const formData = new FormData();
  // formData.append('file', file);
  // formData.append('metadata', JSON.stringify(metadata));
  // const response = await fetch('/api/contracts/upload', {
  //   method: 'POST',
  //   body: formData,
  // });
  // return response.json();

  console.log('API调用: 上传合同文件', { fileName: file.name, metadata });

  // 模拟上传延迟
  await new Promise(resolve => setTimeout(resolve, 2000));

  return {
    id: `contract-${Date.now()}`,
    name: metadata.name,
    type: metadata.type,
    status: 'uploaded',
    uploadedAt: new Date().toISOString(),
    fileSize: file.size,
    fileName: file.name,
  };
}

/**
 * 获取合同列表
 * @param params 查询参数
 * @returns Promise<Contract[]> 合同列表
 */
export async function getContracts(params?: { 
  page?: number; 
  limit?: number; 
  status?: string; 
  type?: string;
}): Promise<Contract[]> {
  // TODO: 实际实现
  // const query = new URLSearchParams(params as any).toString();
  // const response = await fetch(`/api/contracts?${query}`);
  // return response.json();

  console.log('API调用: 获取合同列表', params);
  
  await new Promise(resolve => setTimeout(resolve, 500));
  
  return [
    {
      id: 'contract-001',
      name: '软件采购合同-A公司',
      type: 'purchase',
      status: 'completed',
      uploadedAt: '2025-09-10T10:00:00Z',
      fileSize: 1024000,
      fileName: 'contract-a.pdf',
    },
    {
      id: 'contract-002',
      name: '服务协议-B公司',
      type: 'service',
      status: 'processing',
      uploadedAt: '2025-09-11T09:00:00Z',
      fileSize: 2048000,
      fileName: 'service-agreement-b.pdf',
    },
  ];
}

/**
 * 获取单个合同详情
 * @param contractId 合同ID
 * @returns Promise<Contract> 合同详情
 */
export async function getContract(contractId: string): Promise<Contract> {
  // TODO: 实际实现
  // const response = await fetch(`/api/contracts/${contractId}`);
  // return response.json();

  console.log('API调用: 获取合同详情', { contractId });
  
  await new Promise(resolve => setTimeout(resolve, 300));
  
  return {
    id: contractId,
    name: '软件采购合同-A公司',
    type: 'purchase',
    status: 'completed',
    uploadedAt: '2025-09-10T10:00:00Z',
    fileSize: 1024000,
    fileName: 'contract-a.pdf',
  };
}

// ==================== 任务管理相关API ====================

/**
 * 创建审查任务
 * @param contractId 合同ID
 * @param config 审查配置
 * @returns Promise<Task> 创建的任务
 */
export async function createReviewTask(contractId: string, config: {
  reviewItems: string[];
  rules: Record<string, any>;
}): Promise<Task> {
  // TODO: 实际实现
  // const response = await fetch('/api/tasks', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({ contractId, config }),
  // });
  // return response.json();

  console.log('API调用: 创建审查任务', { contractId, config });
  
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  return {
    id: `task-${Date.now()}`,
    contractId,
    contractTitle: '软件采购合同-A公司',
    type: 'review',
    status: 'pending',
    progress: 0,
    createdAt: new Date().toISOString(),
    riskLevel: 'medium',
    clauseCount: 24,
    riskCount: 7,
  };
}

/**
 * 获取任务列表
 * @param params 查询参数
 * @returns Promise<Task[]> 任务列表
 */
export async function getTasks(params?: {
  page?: number;
  limit?: number;
  status?: string;
  contractId?: string;
}): Promise<Task[]> {
  // TODO: 实际实现
  // const query = new URLSearchParams(params as any).toString();
  // const response = await fetch(`/api/tasks?${query}`);
  // return response.json();

  console.log('API调用: 获取任务列表', params);
  
  await new Promise(resolve => setTimeout(resolve, 500));
  
  return [
    {
      id: 'task-001',
      contractId: 'contract-001',
      contractTitle: '软件采购合同-A公司',
      type: 'review',
      contractType: '采购合同',
      status: 'completed',
      progress: 100,
      createdAt: '2025-09-10T11:00:00Z',
      completedAt: '2025-09-10T11:30:00Z',
      riskLevel: 'medium',
      clauseCount: 24,
      riskCount: 7,
    },
    {
      id: 'task-002',
      contractId: 'contract-002',
      contractTitle: '服务协议-B公司',
      type: 'review',
      contractType: '服务协议',
      status: 'processing',
      progress: 65,
      createdAt: '2025-09-11T09:15:00Z',
      riskLevel: 'high',
      clauseCount: 18,
      riskCount: 12,
    },
  ];
}


/**
 * 检查任务名称是否存在
 * @param taskName 任务名称
 * @returns Promise<boolean> 是否存在
 */
export async function checkTaskNameExists(taskName: string): Promise<boolean> {
  try {
    // 使用审查引擎的前缀路径
    const response = await http.get(`${API_CONFIG.PREFIX_REVIEW_ENGINE}/tasks/check-name?taskName=${encodeURIComponent(taskName)}`);
    return response;
  } catch (error) {
    console.error('检查任务名称失败:', error);
    throw error;
  }
}

/**
 * 删除审查任务
 * @param contractTaskId 合同任务ID
 * @returns Promise<boolean> 删除结果
 */
export async function deleteReviewTask(contractTaskId: string): Promise<boolean> {
  try {
    // 使用审查引擎的前缀路径
    const response = await http.delete(`${API_CONFIG.PREFIX_REVIEW_ENGINE}/tasks/${contractTaskId}`);
    return response;
  } catch (error) {
    console.error('删除任务失败:', error);
    throw error;
  }
}

/**
 * 重试失败的条款
 * @param taskId 任务ID
 * @param clauseIds 条款ID列表
 * @returns Promise<boolean> 重试结果
 */
export async function retryFailedClauses(taskId: string, clauseIds: string[]): Promise<boolean> {
  // TODO: 实际实现
  // const response = await fetch(`/api/tasks/${taskId}/retry`, {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({ clauseIds }),
  // });
  // return response.ok;

  console.log('API调用: 重试失败的条款', { taskId, clauseIds });

  await new Promise(resolve => setTimeout(resolve, 1000));

  return true;
}

// ==================== 报告相关API ====================

/**
 * 获取审查报告
 * @param taskId 任务ID
 * @returns Promise<ReportData> 报告数据
 */
export async function getReport(taskId: string): Promise<ReportData> {
  if (API_CONFIG.USE_MOCK) {
    console.log('API调用: 获取审查报告（模拟）', { taskId });
    
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // 模拟数据保持兼容新结构
    return {
      id: 'report-001',
      taskId: parseInt(taskId) || 1,
      contractTitle: '软件采购合同-A公司',
      riskLevel: 'MEDIUM',
      summary: '合同整体风险水平为中等，主要问题集中在付款条款和责任限制方面。',
      createdAt: '2025-09-11T11:15:00Z',
      updatedAt: '2025-09-11T11:15:00Z',
      statistics: {
        totalClauses: 24,
        reviewed: 24,
        critical: 1,
        high: 1,
        medium: 2,
        low: 2,
        noIssue: 1,
        keyFindings: [
          '付款条款存在较高风险，付款期限过长',
          '数据安全条款缺失关键保护措施',
          '责任条款缺少上限设置'
        ],
        recommendations: [
          '优先处理数据安全条款的合规性问题',
          '调整付款期限至合理范围',
          '增加责任上限条款'
        ]
      },
      ruleResults: [
        {
          id: 'overview',
          title: '审查概览',
          kind: 'overview',
          riskLevel: 'MEDIUM',
          summary: '合同整体结构完整，条款表述清晰，但在付款和责任方面存在中等风险。',
          findings: [
            {
              id: 'finding-001',
              type: 'info',
              description: '合同结构完整，包含必要的基础条款',
              severity: 'LOW',
              evidence: ['structure-analysis'],
            }
          ],
          recommendations: [
            '建议重点关注高风险条款的修改',
            '考虑增加风险防控条款'
          ]
        },
        {
          id: 'payment',
          title: '付款条款审查',
          kind: 'payment',
          riskLevel: 'HIGH',
          summary: '付款条款存在较高风险，主要体现在付款期限过长和违约金条款缺失。',
          findings: [
            {
              id: 'finding-002',
              type: 'risk',
              description: '付款期限超过90天，可能影响现金流',
              severity: 'HIGH',
              evidence: ['rule-payment-001', 'cashflow-analysis'],
            },
            {
              id: 'finding-003',
              type: 'warning',
              description: '缺少逾期付款的违约金条款',
              severity: 'MEDIUM',
              evidence: ['rule-payment-002'],
            }
          ],
          recommendations: [
            '建议将付款期限调整为60天以内',
            '增加逾期付款违约金条款',
          ]
        },
        {
          id: 'delivery',
          title: '交付条款审查',
          kind: 'delivery',
          riskLevel: 'LOW',
          summary: '交付条款整体风险较低，时间安排合理，验收标准明确。',
          findings: [
            {
              id: 'finding-004',
              type: 'info',
              description: '交付时间安排合理',
              severity: 'LOW',
              evidence: ['timeline-analysis'],
            }
          ],
          recommendations: [
            '建议增加分阶段交付的里程碑',
          ]
        },
        {
          id: 'liability',
          title: '责任条款审查',
          kind: 'liability',
          riskLevel: 'MEDIUM',
          summary: '责任条款存在中等风险，责任分配基本合理但缺少责任上限设置。',
          findings: [
            {
              id: 'finding-005',
              type: 'warning',
              description: '缺少责任上限条款',
              severity: 'MEDIUM',
              evidence: ['liability-cap-analysis'],
            }
          ],
          recommendations: [
            '建议增加责任上限条款',
          ]
        },
        {
          id: 'termination',
          title: '终止条款审查',
          kind: 'termination',
          riskLevel: 'LOW',
          summary: '终止条款风险较低，终止条件和程序设置合理。',
          findings: [
            {
              id: 'finding-006',
              type: 'info',
              description: '终止通知期设置合理',
              severity: 'LOW',
              evidence: ['notice-period-check'],
            }
          ],
          recommendations: [
            '建议明确终止后的资料返还义务',
          ]
        },
        {
          id: 'data-security',
          title: '数据安全条款审查',
          kind: 'confidentiality',
          riskLevel: 'CRITICAL',
          summary: '数据安全条款存在严重风险，缺少必要的数据保护和隐私合规条款。',
          findings: [
            {
              id: 'finding-007',
              type: 'risk',
              description: '缺少个人信息保护条款，可能违反《个人信息保护法》',
              severity: 'CRITICAL',
              evidence: ['legal-compliance-check'],
            },
            {
              id: 'finding-008',
              type: 'risk',
              description: '数据泄露责任划分不明确',
              severity: 'HIGH',
              evidence: ['security-analysis'],
            }
          ],
          recommendations: [
            '立即补充个人信息保护条款',
            '明确数据安全责任分配',
          ]
        },
        {
          id: 'general-terms',
          title: '一般条款审查',
          kind: 'general',
          riskLevel: 'NO_RISK',
          summary: '一般条款无明显风险，表述清晰完整。',
          findings: [
            {
              id: 'finding-009',
              type: 'info',
              description: '通知条款完整，送达方式明确',
              severity: 'NO_RISK',
              evidence: ['completeness-check'],
            }
          ],
          recommendations: [
            '保持现有条款即可'
          ]
        }
      ],
      evidences: {
        'rule-payment-001': {
          id: 'rule-payment-001',
          title: '付款期限规则',
          type: 'rule',
          description: '系统内置规则：付款期限不应超过90天',
          content: '根据行业最佳实践，B2B合同的付款期限通常设置在30-90天之间。',
          source: 'system-rules'
        }
      }
    };
  }

  // 真实API调用
  return http.get<ReportData>(getApiUrl(`/cre/api/v1/contract-review/reports/${taskId}`), {
    requireAuth: true
  });
}

/**
 * 导出报告
 * @param taskId 任务ID
 * @param format 导出格式
 * @returns Promise<Blob> 导出的文件
 */
export async function exportReport(taskId: string, format: 'pdf' | 'docx'): Promise<Blob> {
  // TODO: 实际实现
  // const response = await fetch(`/api/reports/${taskId}/export?format=${format}`, {
  //   method: 'POST',
  // });
  // return response.blob();

  console.log('API调用: 导出报告', { taskId, format });
  
  await new Promise(resolve => setTimeout(resolve, 3000));
  
  // 模拟返回文件blob
  return new Blob(['模拟报告内容'], { type: format === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
}

// ==================== 文章对比相关API ====================

/**
 * 获取文章对比数据
 * @param taskId 任务ID
 * @returns Promise<ArticleComparison> 文章对比数据
 */
export async function getArticleComparison(taskId: string): Promise<ArticleComparison> {
  // TODO: 实际实现
  // const response = await fetch(`/api/comparison/${taskId}`);
  // return response.json();

  console.log('API调用: 获取文章对比数据', { taskId });
  
  await new Promise(resolve => setTimeout(resolve, 500));
  
  return {
    title: "智能合同审查平台技术方案",
    contractId: taskId,
    lastModified: "2025-09-15T10:30:00Z",
    paragraphs: [
      {
        id: "para-1",
        title: "平台概述",
        originalContent: "智能合同审查平台是一个基于人工智能技术的企业级应用系统...",
        modifiedContent: "智能合同审查平台是一个基于人工智能和机器学习技术的企业级应用系统...",
        hasChanges: true,
        changeType: "modification",
        changes: [
          { type: "add", text: "和机器学习技术", position: 19 }
        ],
        riskPoints: [
          { id: "risk-1-1", type: "medium", description: "技术栈描述需要更具体", position: 95 }
        ]
      }
    ]
  };
}

/**
 * 导出文章对比
 * @param taskId 任务ID
 * @param format 导出格式
 * @returns Promise<Blob> 导出的文件
 */
export async function exportComparison(taskId: string, format: 'pdf' | 'docx'): Promise<Blob> {
  // TODO: 实际实现
  // const response = await fetch(`/api/comparison/${taskId}/export?format=${format}`, {
  //   method: 'POST',
  // });
  // return response.blob();

  console.log('API调用: 导出文章对比', { taskId, format });
  
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  return new Blob(['模拟对比文档内容'], { type: format === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
}

// ==================== AI对话相关API ====================

/**
 * 发送AI对话消息
 * @param taskId 任务ID
 * @param message 用户消息
 * @param context 上下文信息
 * @returns Promise<string> AI回复
 */
export async function sendChatMessage(taskId: string, message: string, context?: {
  reportId?: string;
  sectionId?: string;
}): Promise<string> {
  // TODO: 实际实现
  // const response = await fetch('/api/chat', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({ taskId, message, context }),
  // });
  // const data = await response.json();
  // return data.reply;

  console.log('API调用: 发送AI对话消��', { taskId, message, context });
  
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  // 模拟AI回复
  const responses = [
    '基于当前报告内容，我建议您关注以下几个方面：\n\n1. 首先处理高风险项目\n2. 与法务团队沟通具体修改方案\n3. 考虑与对方协调整条款',
    '根据合同条款分析，主要风险集中在付款和责任限制方面，建议优先处理这些条款。',
    '我可以为您详细分析任何特定条款的风险点和改进建议，请告诉我您关注的具体内容。',
  ];
  
  return responses[Math.floor(Math.random() * responses.length)];
}

/**
 * 获取聊天历史记录
 * @param taskId 任务ID
 * @returns Promise<ChatMessage[]> 聊天记录
 */
export async function getChatHistory(taskId: string): Promise<Array<{
  id: number;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}>> {
  // TODO: 实际实现
  // const response = await fetch(`/api/chat/${taskId}/history`);
  // return response.json();

  console.log('API调用: 获取聊天历史记录', { taskId });
  
  await new Promise(resolve => setTimeout(resolve, 300));
  
  return [
    {
      id: 1,
      role: 'user',
      content: '这份合同的主要风险点是什么？',
      timestamp: '2025-09-11T14:30:00Z'
    },
    {
      id: 2,
      role: 'assistant',
      content: '根据审查报告，这份合同的主要风险点包括：\n\n1. **付款条款风险**（高风险）\n   - 付款期限120天超过行业标准\n   - 缺少逾期付款违约金条款\n\n2. **责任条款风险**（中等风险）\n   - 缺少责任上限设置\n   - 可能面临无限责任\n\n建议优先处理付款条款相关问题。',
      timestamp: '2025-09-11T14:30:15Z'
    }
  ];
}

// ==================== 仪表板相关API ====================

/**
 * 获取仪表板统计数据
 * @param timeRange 时间范围
 * @returns Promise<DashboardStats> 统计数据
 */
export async function getDashboardStats(timeRange?: '7d' | '30d' | '90d'): Promise<DashboardStats> {
  // TODO: 实际实现
  // const response = await fetch(`/api/dashboard/stats?timeRange=${timeRange || '30d'}`);
  // return response.json();

  console.log('API调用: 获取仪表板统计数据', { timeRange });
  
  await new Promise(resolve => setTimeout(resolve, 500));
  
  return {
    totalContracts: 156,
    completedTasks: 142,
    pendingTasks: 14,
    highRiskContracts: 23,
    recentTasks: [
      {
        id: 'task-001',
        contractId: 'contract-001',
        contractTitle: '软件采购合同-A公司',
        type: 'review',
        status: 'completed',
        progress: 100,
        createdAt: '2025-09-10T11:00:00Z',
        riskLevel: 'medium',
      },
      {
        id: 'task-002',
        contractId: 'contract-002', 
        contractTitle: '服务协议-B公司',
        type: 'review',
        status: 'processing',
        progress: 65,
        createdAt: '2025-09-11T09:15:00Z',
        riskLevel: 'high',
      }
    ],
    riskDistribution: {
      high: 23,
      medium: 45,
      low: 88,
    }
  };
}

// ==================== 合同分类相关API ====================

/**
 * 获取合同分类信息
 * @param contractId 合同ID
 * @returns Promise<ContractClassificationResponse> 合同分类信息
 */
export async function getContractClassification(contractId: number): Promise<ContractClassificationResponse> {
  // 直接调用真实API
  return http.get<ContractClassificationResponse>(`/cm/api/v1/contracts/classification/${contractId}`, {
    requireAuth: true
  });
}

// ==================== 操作日志相关API ====================

/**
 * 查询操作日志
 * @param request 查询请求参数
 * @returns Promise<ApiResponseListOperationLogDTO> 操作日志列表
 */
export async function getReviewLog(request: OperationLogQueryRequest): Promise<ApiResponseListOperationLogDTO> {
  if (API_CONFIG.USE_MOCK) {
    // 模拟查询延迟
    await new Promise(resolve => setTimeout(resolve, 500));

    const mockLogs: OperationLogDTO[] = [
      {
        resourceType: 'CONTRACT',
        description: '文档解析完成',
        result: '成功',
        createdTime: new Date(Date.now() - 10000).toISOString()
      },
      {
        resourceType: 'CLAUSE_EXTRACTION',
        description: '类型识别完成',
        result: '成功',
        createdTime: new Date(Date.now() - 5000).toISOString()
      },
      {
        resourceType: 'CONTRACT',
        description: '结构分析完成',
        result: '成功',
        createdTime: new Date().toISOString()
      }
    ];

    return {
      code: 200,
      message: '查询成功',
      data: mockLogs,
      timestamp: Date.now()
    };
  }

  return http.post<ApiResponseListOperationLogDTO>(getApiUrl('/cm/api/v1/operation-logs/clause-extraction/query'), request);
}

/**
 * 查询条款抽取日志
 * @param contractId 合同ID（可选）
 * @param extractionId 抽取ID（可选）
 * @param includeResourceType 是否包含resourceType参数（默认true）
 * @returns Promise<ApiResponseListOperationLogDTO> 条款抽取日志列表
 */
export async function getClauseExtractionLog(params: { contractId?: number; extractionId?: number; includeResourceType?: boolean }): Promise<ApiResponseListOperationLogDTO> {
  if (API_CONFIG.USE_MOCK) {
    // 模拟查询延迟
    await new Promise(resolve => setTimeout(resolve, 500));

    const mockLogs: OperationLogDTO[] = [
      {
        resourceType: '条款抽取',
        description: '条款抽取任务完成',
        result: '成功抽取10个条款，文档质量：high，置信度0.92',
        createdTime: '2025-12-03 14:34:42'
      },
      {
        resourceType: '条款抽取',
        description: '开始条款抽取任务',
        result: 'IN_PROGRESS',
        createdTime: '2025-12-03 14:32:37'
      }
    ];

    // 按时间排序（最新的在前）
    mockLogs.sort((a, b) => new Date(b.createdTime).getTime() - new Date(a.createdTime).getTime());

    return {
      code: 200,
      message: 'success',
      data: mockLogs,
      timestamp: 1764997179180
    };
  }

  // 构建请求参数
  const request: OperationLogQueryRequest = {};

  // 默认包含 resourceType，除非明确指定为 false
  const shouldIncludeResourceType = params.includeResourceType !== false;
  if (shouldIncludeResourceType) {
    request.resourceType = '条款抽取';
  }

  // 如果提供了contractId，使用contractId
  if (params.contractId) {
    request.contractId = params.contractId;
  }
  // 如果提供了extractionId，使用extractionId
  else if (params.extractionId) {
    request.extractionId = params.extractionId;
  }

  return http.post<ApiResponseListOperationLogDTO>(getApiUrl('/cm/api/v1/operation-logs/clause-extraction/query'), request);
}

// ==================== 合同类型和任务状态API ====================

// 合同类型接口
export interface ContractTypeResponse {
  code: number;
  message: string;
  data: string[];
  timestamp: number;
}

// 任务状态接口 - 实际API返回的是字符串数组
export interface TaskStatusResponse {
  code?: number;
  message?: string;
  data: string[];
  timestamp?: number;
}

// 任务历史接口请求参数
export interface TaskHistoryRequest {
  pageNum?: number;
  pageSize?: number;
  taskName?: string;
  contractType?: string;
  taskStatus?: string;
  startDate?: string;
  endDate?: string;
  sort?: string;
  direction?: string;
}

// 任务详情响应类型 - 根据新的API返回格式定义
export interface TaskDetailResponse {
  taskId: string;
  taskName: string;
  taskType: string;
  status: string;
  configuration: {
    retryPolicy: {
      maxRetries: number;
      retryIntervalMs: number;
      retryCount: number;
      exponentialBackoff: boolean;
      backoffMultiplier: number;
      maxRetryIntervalMs: number;
    };
    timeoutSeconds: number;
    priority: number;
    concurrency: number;
    isDraft: boolean;
    customSettings: {
      contractTitle?: string;
    };
  };
  errorMessage?: string;
  startTime?: string;
  completedAt?: string;
  progressDetail?: {
    currentStage: string;
    progress: number;
    completed: boolean;
  };
  auditInfo?: any;
  contractId: number;
  fileUuid: string;
  businessTags: string[];
  reviewType: string;
  customSelectedReviewTypes: string[];
  industry: string;
  currency: string;
  contractType: string;
  confidence?: number;
  promptTemplateType: string;
  enableTerminology: boolean;
  currentStage?: string;
  progressStr?: string;
  createdTime: string;
}

// 任务历史响应项 - 根据实际API返回格式调整
export interface TaskHistoryItem {
  taskId: string;
  contractId: number;
  fileUuid?: string;
  taskName: string;
  contractType: string;
  status: string;
  currentStage?: string;
  progress: string;
  progressDetail?: {
    currentStage: string;
    progress: number;
    completed: boolean;
  };
  errorMessage?: string;
  configuration?: {
    retryPolicy?: {
      maxRetries: number;
      retryIntervalMs: number;
      retryCount: number;
      exponentialBackoff: boolean;
      backoffMultiplier: number;
      maxRetryIntervalMs: number;
    };
    timeoutSeconds?: number;
    priority?: number;
    isDraft?: boolean;
    customSettings?: Record<string, any>;
  };
  startTime: string;
  completedAt?: string;
  createdTime: string;
}

// 任务历史响应 - 根据实际API返回格式调整
export interface TaskHistoryResponse {
  statistics?: {
    totalTasks: number;
    completedTasks: number;
    runningTasks: number;
    averageDuration: number;
  };
  tasks: TaskHistoryItem[];
  total: number;
  pageNum: number;
  pageSize: number;
  totalPages: number;
}

/**
 * 获取合同类型列表
 * @returns Promise<ContractTypeResponse> 合同类型响应
 */
export async function getContractTypesForTaskList(): Promise<ContractTypeResponse> {
  return http.get<ContractTypeResponse>(getApiUrl('/cm/api/v1/contracts/contract-types'));
}

/**
 * 获取任务状态列表
 * @returns Promise<TaskStatusResponse> 任务状态响应
 */
export async function getTaskStatuses(): Promise<TaskStatusResponse> {
  return http.get<TaskStatusResponse>(getApiUrl('/cre/api/v1/tasks/statuses'));
}

/**
 * 获取任务历史列表
 * @param params 查询参数
 * @returns Promise<TaskHistoryResponse> 任务历史响应
 */
export async function getTaskHistory(params?: TaskHistoryRequest): Promise<TaskHistoryResponse> {
  const query = new URLSearchParams();
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        query.append(key, value.toString());
      }
    });
  }

  const queryString = query.toString();
  const url = getApiUrl(`/cre/api/v1/contract-review/tasks${queryString ? `?${queryString}` : ''}`);

  return http.get<TaskHistoryResponse>(url);
}

// ==================== 合同审查任务相关API ====================

/**
 * 创建合同审查任务
 * @param request 创建请求参数
 * @returns Promise<ContractTaskDto> 创建的任务
 */
export async function createContractReviewTask(request: ContractReviewCreateRequestDto): Promise<ContractTaskDto> {
  if (API_CONFIG.USE_MOCK) {
    // 模拟创建延迟
    await new Promise(resolve => setTimeout(resolve, 1500));

    return {
      id: `task-${Date.now()}`,
      status: 'PENDING',
      fileUuid: request.fileUuid,
      contractId: Math.floor(Math.random() * 1000),
      createdTime: new Date().toISOString()
    };
  }

  // 使用BASE_URL + 端点路径，遵循现有API规范
  return http.post<ContractTaskDto>(`${API_CONFIG.BASE_URL}${API_CONFIG.PREFIX_REVIEW_ENGINE}/contract-review/tasks`, request);
}

// 合同审查任务更新请求类型
export interface ContractReviewTaskUpdateRequest {
  contractTitle: string;
  priority: number;
  timeoutMinutes: number;
  maxRetries: number;
  retryIntervalSeconds: number;
  contractId: number;
  fileUuid: string;
  reviewType: string;
  contractType: string;
  contractStatus: 'DRAFT' | 'ACTIVE';
  promptTemplate: string;
  enableTerminology: boolean;
  customSelectedReviewTypes: string[];
  reviewRules: string[];
  businessTags: string[];
  industry: string;
  currency: string;
  isDraft: boolean;
}

/**
 * 更新合同审查任务
 * @param contractTaskId 任务ID
 * @param request 更新请求参数
 * @returns Promise<ContractTaskDto> 更新后的任务
 */
export async function updateContractReviewTask(contractTaskId: number, request: ContractReviewRequestDto): Promise<ContractTaskDto> {
  if (API_CONFIG.USE_MOCK) {
    // 模拟更新延迟
    await new Promise(resolve => setTimeout(resolve, 1000));

    return {
      id: contractTaskId.toString(),
      status: 'PENDING',
      fileUuid: request.fileUuid,
      contractId: request.contractId,
      createdTime: new Date().toISOString()
    };
  }

  return http.put<ContractTaskDto>(getApiUrl(`/cre/api/v1/contract-review/tasks/${contractTaskId}`), request);
}

/**
 * 更新合同审查任务（完整版）
 * @param contractTaskId 任务ID
 * @param request 更新请求参数
 * @returns Promise<ContractTaskDto> 更新后的任务
 */
export async function updateContractReviewTaskFull(contractTaskId: number, request: ContractReviewTaskUpdateRequest): Promise<ContractTaskDto> {
  if (API_CONFIG.USE_MOCK) {
    // 模拟更新延迟
    await new Promise(resolve => setTimeout(resolve, 1000));

    return {
      id: contractTaskId.toString(),
      status: request.contractStatus === 'DRAFT' ? 'DRAFT' : 'PENDING',
      fileUuid: request.fileUuid,
      contractId: request.contractId,
      createdTime: new Date().toISOString()
    };
  }

  return http.put<ContractTaskDto>(getApiUrl(`/cre/api/v1/contract-review/tasks/${contractTaskId}`), request);
}

/**
 * 获取合同审查任务详情
 * @param taskId 任务ID
 * @returns Promise<ContractTaskDto> 任务详情
 */
export async function getContractReviewTask(taskId: number): Promise<ContractTaskDto> {
  if (API_CONFIG.USE_MOCK) {
    // 模拟查询延迟
    await new Promise(resolve => setTimeout(resolve, 500));

    return {
      id: taskId.toString(),
      status: 'PENDING',
      fileUuid: `file-${Math.random().toString(36).substring(2, 10)}`,
      contractId: Math.floor(Math.random() * 1000),
      createdTime: new Date().toISOString()
    };
  }

  return http.get<ContractTaskDto>(getApiUrl(`/cre/api/v1/contract-review/tasks/${taskId}`));
}

/**
 * 根据taskId获取任务详情（新的API）
 * @param taskId 任务ID
 * @returns Promise<TaskDetailResponse> 任务详情
 */
export async function getTaskDetail(taskId: string): Promise<TaskDetailResponse> {
  return http.get<TaskDetailResponse>(getApiUrl(`/cre/api/v1/contract-review/tasks/${taskId}`));
}

// ==================== 系统配置相关API ====================

/**
 * 获取系统配置
 * @returns Promise<SystemConfig> 系统配置
 */
export async function getSystemConfig(): Promise<{
  contractTypes: Array<{ value: string; label: string; }>;
  reviewItems: Array<{ id: string; name: string; description: string; }>;
  riskRules: Record<string, any>;
}> {
  // TODO: 实际实现
  // const response = await fetch('/api/system/config');
  // return response.json();

  console.log('API调用: 获取系统配置');

  await new Promise(resolve => setTimeout(resolve, 300));

  return {
    contractTypes: [
      { value: 'purchase', label: '采购合同' },
      { value: 'service', label: '服务协议' },
      { value: 'employment', label: '劳动合同' },
      { value: 'lease', label: '租赁合同' },
      { value: 'partnership', label: '合作协议' },
    ],
    reviewItems: [
      { id: 'payment', name: '付款条款', description: '审查付款期限、方式、条件等' },
      { id: 'delivery', name: '交付条款', description: '审查交付时间、标准、验收等' },
      { id: 'liability', name: '责任条款', description: '审查违约责任、赔偿限制等' },
      { id: 'termination', name: '终止条款', description: '审查合同终止条件和程序' },
      { id: 'intellectual', name: '知识产权', description: '审查知识产权归属和保护' },
    ],
    riskRules: {
      payment: {
        maxDays: 90,
        requirePenalty: true,
      },
      liability: {
        requireCap: true,
        maxPercentage: 100,
      }
    }
  };
}

// ==================== 审查规则管理相关API ====================

/**
 * 审查规则分类类型定义
 */
export interface ReviewRuleCategory {
  name: string;
  displayName: string;
  description: string;
}

/**
 * 审查规则分类响应类型
 */
export interface ReviewRuleCategoriesResponse {
  code: number;
  message: string;
  data: ReviewRuleCategory[];
  timestamp: number;
}

/**
 * 审查规则类型定义
 */
export interface ReviewRule {
  id: number;
  ruleName: string;
  ruleType: 'specific' | 'fallback' | 'extended';
  ruleTypeDescription: string;
  applicableContractType: string[];
  applicableClauseType: string[];
  ruleContent: string;
  promptModeCode: 0 | 1 | 2;
  promptModeDescription: string;
  enabled: boolean;
  createTime: string;
  updateTime: string;
  remark?: string;
  fallbackRule: boolean;
  extendedRule: boolean;
}

/**
 * 创建审查规则请求
 */
export interface CreateReviewRuleRequest {
  ruleName: string;
  ruleType: 'specific' | 'fallback' | 'extended';
  applicableContractType: string[];
  applicableClauseType: string[];
  ruleContent: string;
  promptModeCode: 0 | 1 | 2;
  remark?: string;
}

/**
 * 更新审查规则请求
 */
export interface UpdateReviewRuleRequest {
  ruleName: string;
  ruleType: 'specific' | 'fallback' | 'extended';
  applicableContractType: string[];
  applicableClauseType: string[];
  ruleContent: string;
  promptModeCode: 0 | 1 | 2;
  remark?: string;
}

/**
 * 审查规则搜索请求
 */
export interface ReviewRuleSearchRequest {
  ruleName?: string;
  ruleType?: 'specific' | 'fallback' | 'extended';
  contractType?: string;
  clauseType?: string;
  enabled?: boolean;
  promptModeCode?: 0 | 1 | 2;
  page?: number;
  size?: number;
  sort?: string;
  direction?: 'ASC' | 'DESC';
}

/**
 * 分页响应
 */
export interface PageResponse<T> {
  totalPages: number;
  totalElements: number;
  first: boolean;
  last: boolean;
  size: number;
  content: T[];
  number: number;
  numberOfElements: number;
  empty: boolean;
}

/**
 * 搜索审查规则
 * @param request 搜索请求参数
 * @returns Promise<PageResponse<ReviewRule>> 分页结果
 */
export async function searchReviewRules(request: ReviewRuleSearchRequest): Promise<PageResponse<ReviewRule>> {
  return http.post<PageResponse<ReviewRule>>(API_CONFIG.PREFIX_MANAGEMENT + '/review-rules/search', request, {
    requireAuth: true
  });
}

/**
 * 获取所有审查规则（不分页）
 * @returns Promise<ReviewRule[]> 规则列表
 */
export async function getAllReviewRules(): Promise<ReviewRule[]> {
  return http.get<ReviewRule[]>(API_CONFIG.PREFIX_MANAGEMENT + '/review-rules', {
    requireAuth: true
  });
}

/**
 * 根据ID获取审查规则
 * @param id 规则ID
 * @returns Promise<ReviewRule> 规则详情
 */
export async function getReviewRuleById(id: number): Promise<ReviewRule> {
  return http.get<ReviewRule>(API_CONFIG.PREFIX_MANAGEMENT + `/review-rules/${id}`, {
    requireAuth: true
  });
}

/**
 * 创建审查规则
 * @param request 创建请求
 * @returns Promise<ReviewRule> 创建的规则
 */
export async function createReviewRule(request: CreateReviewRuleRequest): Promise<ReviewRule> {
  return http.post<ReviewRule>(API_CONFIG.PREFIX_MANAGEMENT + '/review-rules', request, {
    requireAuth: true
  });
}

/**
 * 更新审查规则
 * @param id 规则ID
 * @param request 更新请求
 * @returns Promise<ReviewRule> 更新后的规则
 */
export async function updateReviewRule(id: number, request: UpdateReviewRuleRequest): Promise<ReviewRule> {
  return http.put<ReviewRule>(API_CONFIG.PREFIX_MANAGEMENT + `/review-rules/${id}`, request, {
    requireAuth: true
  });
}

/**
 * 删除审查规则
 * @param id 规则ID
 * @returns Promise<boolean> 删除结果
 */
export async function deleteReviewRule(id: number): Promise<boolean> {
  await http.delete(API_CONFIG.PREFIX_MANAGEMENT + `/review-rules/${id}`, {
    requireAuth: true
  });
  return true;
}

/**
 * 批量删除审查规则
 * @param ids 规则ID列表
 * @returns Promise<number> 删除的数量
 */
export async function batchDeleteReviewRules(ids: number[]): Promise<number> {
  const result = await http.post<{ deletedCount: number }>(API_CONFIG.PREFIX_MANAGEMENT + '/review-rules/batch-delete', { ids }, {
    requireAuth: true
  });
  return result.deletedCount;
}

/**
 * 启用/禁用审查规则
 * @param id 规则ID
 * @param enabled 启用状态
 * @returns Promise<boolean> 操作结果
 */
export async function toggleReviewRuleStatus(id: number, enabled: boolean): Promise<boolean> {
  const endpoint = enabled ? 'enable' : 'disable';
  await http.put(API_CONFIG.PREFIX_MANAGEMENT + `/review-rules/${id}/${endpoint}`, {}, {
    requireAuth: true
  });
  return true;
}

/**
 * 获取所有审查规则分类
 * @returns Promise<ReviewRuleCategory[]> 审查规则分类数组
 */
export async function getReviewRuleCategories(): Promise<ReviewRuleCategory[]> {
  return http.get<ReviewRuleCategory[]>('/cm/api/v1/review-rules/categories', {
    requireAuth: true
  });
}

/**
 * 获取合同类型列表
 * @returns Promise<string[]> 合同类型列表
 */
export async function getContractTypes(): Promise<string[]> {
  return http.get<string[]>(API_CONFIG.PREFIX_MANAGEMENT + '/contracts/contract-types', {
    requireAuth: true
  });
}

/**
 * 获取条款类型列表
 * @returns Promise<string[]> 条款类型列表
 */
export async function getClauseTypes(): Promise<string[]> {
  return http.get<string[]>(API_CONFIG.PREFIX_MANAGEMENT + '/clauses/clause-types', {
    requireAuth: true
  });
}

// ==================== 提示词模板相关类型 ====================

export interface PromptRule {
  id: number;
  promptName: string;
  promptType: 'INNER' | 'CUSTOM';
  promptRole: 'SYSTEM' | 'USER' | 'ASSISTANT';
  promptContent: string;
  enabled: boolean;
  responseFormat: string;
  remark?: string;
  createdBy: number;
  updatedBy: number;
  createdTime: string;
  updatedTime: string;
  objectVersionNumber: number;
}

export interface CreatePromptRuleRequest {
  promptName: string;
  promptType: 'INNER' | 'CUSTOM';
  promptRole: 'SYSTEM' | 'USER' | 'ASSISTANT';
  promptContent: string;
  enabled: boolean;
  responseFormat?: string;
  remark?: string;
}

export interface UpdatePromptRuleRequest {
  promptName: string;
  promptContent: string;
  enabled: boolean;
  responseFormat?: string;
  remark?: string;
}

export interface PromptRuleSearchRequest {
  promptName?: string;
  promptTypes?: ('INNER' | 'CUSTOM')[];
  promptRoles?: ('SYSTEM' | 'USER' | 'ASSISTANT')[];
  enabled?: boolean;
  responseFormat?: string;
  createdBy?: number;
  createdTimeStart?: string;
  createdTimeEnd?: string;
  updatedTimeStart?: string;
  updatedTimeEnd?: string;
  remark?: string;
  keyword?: string;
  page?: number;
  size?: number;
  sort?: string;
  direction?: 'ASC' | 'DESC';
}

// ==================== 提示词模板相关API ====================

/**
 * 分页查询提示词模板
 * @param request 查询请求
 * @returns Promise<PageResponse<PromptRule>> 分页结果
 */
export async function searchPromptRules(request: PromptRuleSearchRequest): Promise<PageResponse<PromptRule>> {
  return http.post<PageResponse<PromptRule>>(API_CONFIG.PREFIX_MANAGEMENT + '/prompts/search', request, {
    requireAuth: true
  });
}

/**
 * 获取所有提示词模板（不分页）
 * @returns Promise<PromptRule[]> 提示词列表
 */
export async function getAllPromptRules(): Promise<PromptRule[]> {
  return http.get<PromptRule[]>(API_CONFIG.PREFIX_MANAGEMENT + '/prompts/list', {
    requireAuth: true
  });
}

/**
 * 根据ID获取提示词模板
 * @param id 提示词模板ID
 * @returns Promise<PromptRule> 提示词详情
 */
export async function getPromptRuleById(id: number): Promise<PromptRule> {
  return http.get<PromptRule>(API_CONFIG.PREFIX_MANAGEMENT + `/prompts/${id}`, {
    requireAuth: true
  });
}

/**
 * 创建提示词模板
 * @param request 创建请求
 * @returns Promise<PromptRule> 创建的提示词模板
 */
export async function createPromptRule(request: CreatePromptRuleRequest): Promise<PromptRule> {
  return http.post<PromptRule>(API_CONFIG.PREFIX_MANAGEMENT + '/prompts', request, {
    requireAuth: true
  });
}

/**
 * 更新提示词模板
 * @param id 提示词模板ID
 * @param request 更新请求
 * @returns Promise<PromptRule> 更新后的提示词模板
 */
export async function updatePromptRule(id: number, request: UpdatePromptRuleRequest): Promise<PromptRule> {
  return http.put<PromptRule>(API_CONFIG.PREFIX_MANAGEMENT + `/prompts/${id}`, request, {
    requireAuth: true
  });
}

/**
 * 删除提示词模板
 * @param id 提示词模板ID
 * @returns Promise<boolean> 删除结果
 */
export async function deletePromptRule(id: number): Promise<boolean> {
  await http.delete(API_CONFIG.PREFIX_MANAGEMENT + `/prompts/${id}`, {
    requireAuth: true
  });
  return true;
}

/**
 * 启用提示词模板
 * @param id 提示词模板ID
 * @returns Promise<boolean> 操作结果
 */
export async function enablePromptRule(id: number): Promise<boolean> {
  await http.put(API_CONFIG.PREFIX_MANAGEMENT + `/prompts/${id}/enable`, {}, {
    requireAuth: true
  });
  return true;
}

/**
 * 禁用提示词模板
 * @param id 提示词模板ID
 * @returns Promise<boolean> 操作结果
 */
export async function disablePromptRule(id: number): Promise<boolean> {
  await http.put(API_CONFIG.PREFIX_MANAGEMENT + `/prompts/${id}/disable`, {}, {
    requireAuth: true
  });
  return true;
}

/**
 * 获取所有启用的提示词模板（分页）
 * @param pageNum 页码
 * @param pageSize 页面大小
 * @returns Promise<PageResponse<PromptRule>> 分页结果
 */
export async function getEnabledPromptRules(pageNum?: number, pageSize?: number): Promise<PageResponse<PromptRule>> {
  const params = new URLSearchParams();
  if (pageNum !== undefined) params.append('pageNum', pageNum.toString());
  if (pageSize !== undefined) params.append('pageSize', pageSize.toString());

  return http.get<PageResponse<PromptRule>>(
    `${API_CONFIG.PREFIX_MANAGEMENT}/prompts/enabled?${params.toString()}`,
    { requireAuth: true }
  );
}

/**
 * 根据类型获取启用的提示词模板（分页）
 * @param type 提示词类型
 * @param pageNum 页码
 * @param pageSize 页面大小
 * @returns Promise<PageResponse<PromptRule>> 分页结果
 */
export async function getEnabledPromptRulesByType(
  type: string,
  pageNum?: number,
  pageSize?: number
): Promise<PageResponse<PromptRule>> {
  const params = new URLSearchParams();
  if (pageNum !== undefined) params.append('pageNum', pageNum.toString());
  if (pageSize !== undefined) params.append('pageSize', pageSize.toString());

  return http.get<PageResponse<PromptRule>>(
    `${API_CONFIG.PREFIX_MANAGEMENT}/prompts/enabled/${type}?${params.toString()}`,
    { requireAuth: true }
  );
}


/**
 * 条款DTO
 */
export interface ClauseDTO {
    id: number;
    extractionTaskId: number;
    contractId: number;
    clauseType: string;
    clauseTypeDescription: string;
    clauseTitle: string;
    clauseContent: string;
    clausePosition: string;
    confidenceScore: number;
    extractedEntities: any;
    riskLevel: string;
    riskLevelDescription: string;
    riskFactors: any;
    createdTime: string;
    hasRisk: boolean;
    isHighRisk: boolean;
    hasConfidenceScore: boolean;
    hasExtractedEntities: boolean;
    hasRiskFactors: boolean;
}

/**
 * 获取合同的条款列表
 * @param contractId 合同ID
 * @returns Promise<ClauseDTO[]> 条款列表
 */
export async function getClausesByContractId(
    contractId: number
): Promise<ClauseDTO[]> {
    return http.get<ClauseDTO[]>(
        `/cm/api/v1/clauses/contract/${contractId}`,
        { requireAuth: true }
    );
}

/**
 * 根据条款ID获取条款详情
 * @param clauseId 条款ID
 * @returns Promise<ClauseDTO> 条款详情
 */
export async function getClauseById(
    clauseId: number
): Promise<ClauseDTO> {
    return http.get<ClauseDTO>(
        `/cm/api/v1/clauses/${clauseId}`,
        { requireAuth: true }
    );
}

/**
 * 更新条款
 * @param clauseId 条款ID
 * @param clause 条款数据
 * @returns Promise<ClauseDTO> 更新后的条款
 */
export async function updateClause(
    clauseId: number,
    clause: ClauseDTO
): Promise<ClauseDTO> {
    return http.put<ClauseDTO>(
        `/cm/api/v1/clauses/${clauseId}`,
        clause,
        { requireAuth: true }
    );
}

/**
 * 删除条款
 * @param clauseId 条款ID
 * @returns Promise<void>
 */
export async function deleteClause(
    clauseId: number
): Promise<void> {
    await http.delete(
        `/cm/api/v1/clauses/${clauseId}`,
        { requireAuth: true }
    );
}

// ==================== 系统健康状态相关 ====================

/**
 * 系统服务状态接口
 */
export interface ServiceHealthStatus {
    serviceName: string;
    status: 'HEALTHY' | 'AVAILABLE' | 'DANGER' | 'UNAVAILABLE';
    healthyCount: number;
    unhealthyCount: number;
    totalInstance: number;
}

/**
 * 系统健康状态响应接口
 */
export interface SystemHealthResponse {
    code: number;
    data: ServiceHealthStatus[];
    updateTime: string;
    message: string;
}

/**
 * 获取系统健康状态
 * @returns Promise<SystemHealthResponse> 系统健康状态
 */
export async function getSystemHealth(): Promise<SystemHealthResponse> {
    // http utility returns only the data field, but we need the full response
    // So we use axios directly to get the raw response
    const axios = (await import('axios')).default;
    const response = await axios.get(`${API_CONFIG.BASE_URL}/cg/health/services`);
    return response.data as SystemHealthResponse;
}