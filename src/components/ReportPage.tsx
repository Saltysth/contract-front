import React, {useEffect, useState} from 'react';
import {useNavigate, useParams} from 'react-router-dom';
import {Card, CardContent, CardHeader, CardTitle} from './ui/card';
import {Button} from './ui/button';
import {Badge} from './ui/badge';
import {Input} from './ui/input';
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from './ui/select';
import {ScrollArea} from './ui/scroll-area';
import {Separator} from './ui/separator';
import {Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle} from './ui/sheet';
import {Collapsible, CollapsibleContent, CollapsibleTrigger} from './ui/collapsible';
import {Textarea} from './ui/textarea';
import {Progress} from './ui/progress';
import {
    AlertTriangle,
    ArrowLeft,
    BookOpen,
    Bot,
    CheckCircle,
    ChevronDown,
    ChevronRight,
    Clock,
    Download,
    ExternalLink,
    Eye,
    FileDown,
    FileText,
    Info,
    MessageCircle,
    Search,
    Send,
    Shield,
    Star,
    Target,
    TrendingUp,
    User,
    Zap
} from 'lucide-react';
// API调用: 引入报告和AI对话相关API函数
import {exportReport, getChatHistory, getReport, ReportData, RiskLevel} from '../services/api';
import {getFindingTypeColor, getFindingTypeLabel, getRiskBadgeColor, getRiskLabel} from '../utils/riskLevelUtils';

const mockReportData = {
    id: 'report-001',
    taskId: 1,
    contractTitle: '软件采购合同-A公司',
    riskLevel: 'MEDIUM' as RiskLevel,
    summary: '合同整体风险水平为中等，主要问题集中在付款条款和责任限制方面，建议重点关注第3条和第8条的修改。',
    createdAt: '2025-09-11T11:15:00Z',
    updatedAt: '2025-09-11T11:15:00Z',
    statistics: {
        totalClauses: 24,
        reviewed: 24,
        critical: 1,
        high: 1,
        medium: 2,
        low: 2,
        noIssue: 1
    },
    ruleResults: [
        {
            id: 'overview',
            title: '审查概览',
            kind: 'overview' as const,
            riskLevel: 'MEDIUM' as RiskLevel,
            summary: '合同整体结构完整，条款表述清晰，但在付款和责任方面存在中等风险。',
            findings: [
                {
                    id: 'finding-001',
                    type: 'info' as const,
                    description: '合同结构完整，包含必要的基础条款',
                    severity: 'LOW' as RiskLevel,
                    evidence: ['structure-analysis', 'completeness-check']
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
            kind: 'payment' as const,
            riskLevel: 'HIGH' as RiskLevel,
            summary: '付款条款存在较高风险，主要体现在付款期限过长和违约金条款缺失。',
            findings: [
                {
                    id: 'finding-002',
                    type: 'risk' as const,
                    description: '付款期限超过90天，可能影响现金流',
                    severity: 'HIGH' as RiskLevel,
                    evidence: ['rule-payment-001', 'cashflow-analysis', 'industry-benchmark']
                },
                {
                    id: 'finding-003',
                    type: 'warning' as const,
                    description: '缺少逾期付款的违约金条款',
                    severity: 'MEDIUM' as RiskLevel,
                    evidence: ['rule-payment-002', 'legal-best-practices']
                },
                {
                    id: 'finding-004',
                    type: 'info' as const,
                    description: '付款方式和账户信息表述清晰',
                    severity: 'LOW' as RiskLevel,
                    evidence: ['clarity-check']
                }
            ],
            recommendations: [
                '建议将付款期限调整为60天以内',
                '增加逾期付款违约金条款，建议为未付款项的0.05%/天',
                '明确付款条件和支付流程',
                '考虑增加预付款或分期付款条款'
            ]
        },
        {
            id: 'delivery',
            title: '交付条款审查',
            kind: 'delivery' as const,
            riskLevel: 'LOW' as RiskLevel,
            summary: '交付条款整体风险较低，时间安排合理，验收标准明确。',
            findings: [
                {
                    id: 'finding-005',
                    type: 'info' as const,
                    description: '交付时间安排合理，符合项目实际情况',
                    severity: 'LOW' as RiskLevel,
                    evidence: ['timeline-analysis', 'feasibility-check']
                },
                {
                    id: 'finding-006',
                    type: 'info' as const,
                    description: '验收标准明确，便于执行',
                    severity: 'LOW' as RiskLevel,
                    evidence: ['acceptance-standards', 'clarity-check']
                },
                {
                    id: 'finding-007',
                    type: 'suggestion' as const,
                    description: '可考虑增加分阶段交付的里程碑设置',
                    severity: 'LOW' as RiskLevel,
                    evidence: ['project-management-best-practices']
                }
            ],
            recommendations: [
                '建议增加分阶段交付的里程碑',
                '明确延迟交付的处理机制',
                '考虑设置交付质量保证条款'
            ]
        },
        {
            id: 'liability',
            title: '责任条款审查',
            kind: 'liability' as const,
            riskLevel: 'MEDIUM' as RiskLevel,
            summary: '责任条款存在中等风险，责任分配基本合理但缺少责任上限设置。',
            findings: [
                {
                    id: 'finding-008',
                    type: 'warning' as const,
                    description: '缺少责任上限条款，可能面临无限责任风险',
                    severity: 'MEDIUM' as RiskLevel,
                    evidence: ['liability-cap-analysis', 'risk-assessment']
                },
                {
                    id: 'finding-009',
                    type: 'info' as const,
                    description: '违约责任条款表述清晰',
                    severity: 'LOW' as RiskLevel,
                    evidence: ['clarity-check', 'legal-review']
                }
            ],
            recommendations: [
                '建议增加责任上限条款，限制在合同总价的一定比例',
                '明确不可抗力情况下的责任免除',
                '细化违约情形和相应的责任承担'
            ]
        },
        {
            id: 'termination',
            title: '终止条款审查',
            kind: 'termination' as const,
            riskLevel: 'LOW' as RiskLevel,
            summary: '终止条款风险较低，终止条件和程序设置合理。',
            findings: [
                {
                    id: 'finding-010',
                    type: 'info' as const,
                    description: '终止通知期设置合理（30天）',
                    severity: 'LOW' as RiskLevel,
                    evidence: ['notice-period-check', 'industry-standard']
                },
                {
                    id: 'finding-011',
                    type: 'info' as const,
                    description: '终止条件明确，程序完善',
                    severity: 'LOW' as RiskLevel,
                    evidence: ['termination-conditions', 'procedure-check']
                }
            ],
            recommendations: [
                '建议明确终止后的资料返还义务',
                '考虑增加终止补偿条款'
            ]
        },
        {
            id: 'data-security',
            title: '数据安全条款审查',
            kind: 'confidentiality' as const,
            riskLevel: 'CRITICAL' as RiskLevel,
            summary: '数据安全条款存在严重风险，缺少必要的数据保护和隐私合规条款。',
            findings: [
                {
                    id: 'finding-012',
                    type: 'risk' as const,
                    description: '缺少个人信息保护条款，可能违反《个人信息保护法》',
                    severity: 'CRITICAL' as RiskLevel,
                    evidence: ['legal-compliance-check', 'data-protection-law']
                },
                {
                    id: 'finding-013',
                    type: 'risk' as const,
                    description: '数据泄露责任划分不明确',
                    severity: 'HIGH' as RiskLevel,
                    evidence: ['security-analysis', 'liability-check']
                }
            ],
            recommendations: [
                '立即补充个人信息保护条款',
                '明确数据安全责任分配',
                '增加数据泄露应急处理机制',
                '确保符合相关法律法规要求'
            ]
        },
        {
            id: 'general-terms',
            title: '一般条款审查',
            kind: 'general' as const,
            riskLevel: 'NO_RISK' as RiskLevel,
            summary: '一般条款无明显风险，表述清晰完整。',
            findings: [
                {
                    id: 'finding-014',
                    type: 'info' as const,
                    description: '通知条款完整，送达方式明确',
                    severity: 'NO_RISK' as RiskLevel,
                    evidence: ['completeness-check']
                },
                {
                    id: 'finding-015',
                    type: 'info' as const,
                    description: '合同变更程序规范',
                    severity: 'NO_RISK' as RiskLevel,
                    evidence: ['procedure-check']
                }
            ],
            recommendations: [
                '保持现有条款即可'
            ]
        }
    ],
    evidences: {}
};

const evidenceDatabase = {
    'rule-payment-001': {
        title: '付款期限规则',
        type: 'rule',
        description: '系统内置规则：付款期限不应超过90天，以保证现金流健康。',
        content: '根据行业最佳实践，B2B合同的付款期限通常设置在30-90天之间。超过90天的付款期限会增加现金流风险，特别是对中小企业而言。'
    },
    'cashflow-analysis': {
        title: '现金流分析',
        type: 'analysis',
        description: 'AI模型基于现金流理论的风险评估结果。',
        content: '长期应收账款会���用大量流动资金，影响企业正常经营。建议优化付款条件，提升现金周转效率。'
    },
    'industry-benchmark': {
        title: '行业基准数据',
        type: 'benchmark',
        description: '基于同行业合同数据的对比分析。',
        content: '软件行业的标准付款期限为45-60天，当前合同的120天付款期限明显高于行业平均水平。'
    },
    'legal-best-practices': {
        title: '法律最佳实践',
        type: 'knowledge',
        description: '基于法律条文库的最佳实践建议。',
        content: '根据《合同法》相关条款，违约金条款有助于保护守约方权益，建议设置合理的违约金标准。'
    }
};

const chatHistory = [
    {
        id: 1,
        role: 'user' as const,
        content: '这份合同的主要风险点是什么？',
        timestamp: '2025-09-11T14:30:00Z'
    },
    {
        id: 2,
        role: 'assistant' as const,
        content: '根据审查报告，这份合同的主要风险点包括：\n\n1. **付款条款风险**（高风险）\n   - 付款期限120天超过行业标准\n   - 缺少逾期付款违约金条款\n\n2. **责任条款风险**（中等风险）\n   - 缺少责任上限设置\n   - 可能面临无限责任\n\n建议优先处理付款条款相关问题。',
        timestamp: '2025-09-11T14:30:15Z'
    }
];

export function ReportPage() {
    const {taskId} = useParams();
    const navigate = useNavigate();
    // API集成: 报告数据状态管理
    const [reportData, setReportData] = useState<ReportData | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectedSection, setSelectedSection] = useState('overview');
    const [riskFilter, setRiskFilter] = useState<RiskLevel[]>([]); // 明确类型
    const [searchTerm, setSearchTerm] = useState('');
    const [showEvidenceDrawer, setShowEvidenceDrawer] = useState(false);
    const [selectedEvidence, setSelectedEvidence] = useState<string | null>(null);
    const [showChatSidebar, setShowChatSidebar] = useState(false);
    const [chatMessages, setChatMessages] = useState(chatHistory);
    const [newMessage, setNewMessage] = useState('');
    const [isExporting, setIsExporting] = useState(false);
    const [exportFormat, setExportFormat] = useState<'pdf' | 'docx'>('pdf');
    const [expandedRecommendations, setExpandedRecommendations] = useState<string[]>([]);

    // 视图模式状态
    const [viewMode, setViewMode] = useState<'report' | 'comparison'>('report');

    // 文章段落选择状态
    const [selectedParagraph, setSelectedParagraph] = useState<string>('');

    // API调用: 组件挂载时获取报告数据和聊天历史
    useEffect(() => {
        const fetchReportData = async () => {
            if (!taskId) return;

            try {
                // 并行获取报告数据和聊天历史
                const [report, history] = await Promise.all([
                    getReport(taskId),
                    getChatHistory(taskId)
                ]);

                setReportData(report);
                setChatMessages(history);
            } catch (error) {
                console.error('获取报告数据失败:', error);
                // TODO: 在生产环境中应该显示错误提示
            } finally {
                setLoading(false);
            }
        };

        fetchReportData();
    }, [taskId]);

    // 模拟文章数据
    const [articleData] = useState({
        title: "智能合同审查平台技术方案",
        paragraphs: [
            {
                id: "para-1",
                originalContent: "智能合同审查平台是一个基于人工智能技术的企业级应用系统，旨在为法务团队提供高效、准确的合同条款分析和风险识别服务。该平台采用先进的自然语言处理技术，能够自动识别合同中的关键条款，并根据预设的规则和历史案例提供专业的审查意见。",
                modifiedContent: "智能合同审查平台是一个基于人工智能和机器学习技术的企业级应用系统，专门为法务团队和合规部门提供高效、准确、智能化的合同条款分析和风险识别服务。该平台采用最新的自然语言处理技术和深度学习算法，能够自动识别、分析合同中的关键条款，并根据行业最佳实践、法律法规要求以及企业历史案例数据库提供专业的审查意见和改进建议。",
                hasChanges: true,
                changeReason: "增加了技术细节描述，强调了目标用户群体，提升了专业性表达"
            },
            {
                id: "para-2",
                originalContent: "平台的核心功能包括合同上传、自动分类、条款抽取、风险评估和报告生成。用户可以通过简单的操作界面完成整个审查流程，系统会自动生成详细的审查报告，帮助用户快速了解合同的潜在风险和改进建议。",
                modifiedContent: "平台的核心功能模块包括：智能合同上传与格式识别、基于AI的自动分类与标签化、精准的条款抽取与语义分析、多维度风险评估与等级划分、以及可视化的审查报告自动生成。用户可以通过直观友好的操作界面，轻松完成从合同上传到最终报告输出的完整审查流程。系统将自动生成包含风险热力图、条款对比分析、改进建议清单等内容的专业审查报告，帮助用户快速准确地了解合同的潜在法律风险、商业风险以及具体的优化改进方案。",
                hasChanges: true,
                changeReason: "详细展开了功能描述，增加了技术特色和用户价值说明"
            },
            {
                id: "para-3",
                originalContent: "在技术架构方面，平台采用分布式微服务架构，确保系统的高可用性和扩展性。前端使用React技术栈，后端基于Java Spring Boot框架，数据库采用MySQL存储结构化数据，同时集成了Elasticsearch用于全文检索功能。",
                modifiedContent: null,
                hasChanges: false,
                changeReason: null
            },
            {
                id: "para-4",
                originalContent: "平台具备完善的权限管理和审计功能，支持多租户模式，能够满足大型企业的复杂组织架构需求。同时提供API接口，方便与现有的ERP、CRM等企业系统进行集成。",
                modifiedContent: "平台具备企业级的权限管理体系和全程审计追踪功能，支持多租户SaaS模式部署，能够灵活适应大型企业的复杂组织架构和多层级权限需求。平台提供标准化的RESTful API接口和SDK开发包，支持与企业现有的ERP、CRM、OA、财务系统等进行无缝集成，实现合同数据的统一管理和工作流程的自动化衔接。",
                hasChanges: true,
                changeReason: "强化了企业级特性描述，增加了集成能力的技术细节"
            }
        ]
    });

    // 段落点击处理函数
    const handleParagraphClick = (paragraphId: string) => {
        setSelectedParagraph(paragraphId);
        // 滚动到对应的原文段落
        const element = document.getElementById(`original-${paragraphId}`);
        if (element) {
            element.scrollIntoView({behavior: 'smooth', block: 'center'});
        }
    };

    // 计算每个风险等级的section数量
    const getRiskCountFromStatistics = (risk: RiskLevel): number => {
        if (!reportData?.statistics) return 0;
        switch (risk) {
            case 'CRITICAL':
                return reportData.statistics.critical;
            case 'HIGH':
                return reportData.statistics.high;
            case 'MEDIUM':
                return reportData.statistics.medium;
            case 'LOW':
                return reportData.statistics.low;
            case 'NO_RISK':
                return reportData.statistics.noIssue;
            default:
                return 0;
        }
    };

    const filteredSections = reportData?.ruleResults?.filter(section => {
        // 搜索匹配
        const matchesSearch = searchTerm === '' ||
            section.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            section.findings.some(f => f.description.toLowerCase().includes(searchTerm.toLowerCase()));

        // 风险等级匹配 - 如果没有选中任何筛选，显示全部
        // 将两边都转换为大写进行比较
        const matchesRisk = riskFilter.length === 0 || 
            riskFilter.some(filter => filter.toUpperCase() === section.riskLevel.toUpperCase());

        return matchesSearch && matchesRisk;
    }) || [];

    const handleRiskFilterChange = (risk: RiskLevel) => { // 明确参数类型
        setRiskFilter(prev => {
            const newFilter = prev.includes(risk)
                ? prev.filter(r => r !== risk)
                : [...prev, risk];
            // console.log('Risk filter changed:', { risk, newFilter, riskLevel: risk });
            return newFilter;
        });
    };

    const handleEvidenceClick = (evidenceId: string) => {
        setSelectedEvidence(evidenceId);
        setShowEvidenceDrawer(true);
    };

    const handleSendMessage = () => {
        if (!newMessage.trim()) return;

        const userMessage = {
            id: chatMessages.length + 1,
            role: 'user' as const,
            content: newMessage,
            timestamp: new Date().toISOString()
        };

        setChatMessages(prev => [...prev, userMessage]);
        setNewMessage('');

        // Simulate AI response
        setTimeout(() => {
            const aiResponse = {
                id: chatMessages.length + 2,
                role: 'assistant' as const,
                content: '我正在分析您的问题，请稍候...\n\n基于当前报告内容，我建议您关注以下几个方面：\n\n1. 首先处理高风险项目\n2. 与法务团队沟通具体修改方案\n3. 考虑与对方协商调整条款',
                timestamp: new Date().toISOString()
            };
            setChatMessages(prev => [...prev, aiResponse]);
        }, 1500);
    };

    // API调用: 导出报告
    const handleExport = async () => {
        if (!taskId) return;

        setIsExporting(true);
        try {
            // API调用: 导出报告
            const blob = await exportReport(taskId, exportFormat);

            // 创建下载链接
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            const filename = `${reportData?.contractTitle || 'report'}-审查报告.${exportFormat}`;
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);

        } catch (error) {
            console.error('导出失败:', error);
            // TODO: 在生产环境中应该显示错误提示
        } finally {
            setIsExporting(false);
        }
    };

    // Loading状态
    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
                    <p className="text-gray-600">加载报告数据...</p>
                </div>
            </div>
        );
    }

    // 错误状态
    if (!reportData) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4"/>
                    <p className="text-gray-600 mb-4">加载报告数据失败</p>
                    <Button onClick={() => window.location.reload()}>
                        重试
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <Button variant="ghost" size="sm" onClick={() => navigate(`/tasks/${taskId}`)}>
                                <ArrowLeft className="h-4 w-4 mr-2"/>
                                返回任务详情
                            </Button>
                            <div>
                                <h1 className="text-2xl font-medium">{reportData.contractTitle}</h1>
                                <div className="flex items-center space-x-4 mt-1">
                                    <p className="text-gray-600 text-sm">
                                        报告ID: {reportData.id}
                                    </p>
                                    <Badge className={getRiskBadgeColor(reportData.riskLevel)}>
                                        {getRiskLabel(reportData.riskLevel)}
                                    </Badge>
                                    <span className="text-gray-500 text-sm">
                    生成于 {new Date(reportData.createdAt).toLocaleString()}
                  </span>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Select value={exportFormat}
                                    onValueChange={(value: 'pdf' | 'docx') => setExportFormat(value)}>
                                <SelectTrigger className="w-24">
                                    <SelectValue/>
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="pdf">PDF</SelectItem>
                                    <SelectItem value="docx">Word</SelectItem>
                                </SelectContent>
                            </Select>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleExport}
                                disabled={isExporting}
                            >
                                {isExporting ? (
                                    <>
                                        <div
                                            className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600 mr-2"></div>
                                        导出中...
                                    </>
                                ) : (
                                    <>
                                        <Download className="h-4 w-4 mr-2"/>
                                        导出报告
                                    </>
                                )}
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                    alert('Demo阶段暂不支持文章对比功能，敬请期待！');
                                }}
                            >
                                <Eye className="h-4 w-4 mr-2"/>
                                文章对比
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                    alert('Demo阶段暂不支持报告对话功能，敬请期待！');
                                }}
                            >
                                <MessageCircle className="h-4 w-4 mr-2"/>
                                报告对话
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 py-6">
                <div className="grid grid-cols-12 gap-6">
                    {/* Left Sidebar - TOC */}
                    <div className="col-span-3">
                        <Card className="sticky top-24">
                            <CardHeader>
                                <CardTitle className="text-base flex items-center justify-between">
                                    <span>{viewMode === 'comparison' ? '文章目录' : '目录导航'}</span>
                                    <Button variant="ghost" size="sm">
                                        <Search className="h-4 w-4"/>
                                    </Button>
                                </CardTitle>

                                {/* View Mode Toggle */}
                                <div className="flex bg-gray-100 rounded-lg p-1 mb-4">
                                    <button
                                        onClick={() => setViewMode('report')}
                                        className={`flex-1 px-3 py-2 text-sm rounded-md transition-all ${
                                            viewMode === 'report'
                                                ? 'bg-white shadow-sm text-blue-600 font-medium'
                                                : 'text-gray-600 hover:text-gray-900'
                                        }`}
                                    >
                                        <FileText className="h-4 w-4 inline mr-2"/>
                                        审查报告
                                    </button>
                                    <button
                                        onClick={() => {
                                            alert('Demo阶段暂不支持文章对比功能，敬请期待！');
                                        }}
                                        className="flex-1 px-3 py-2 text-sm rounded-md transition-all text-gray-600 hover:text-gray-900"
                                    >
                                        <Eye className="h-4 w-4 inline mr-2"/>
                                        文章对比
                                    </button>
                                </div>

                                {/* Search and Filters */}
                                {viewMode === 'report' && (
                                    <div className="space-y-3">
                                        <div className="relative">
                                            <Search
                                                className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400"/>
                                            <Input
                                                placeholder="搜索分节..."
                                                value={searchTerm}
                                                onChange={(e) => setSearchTerm(e.target.value)}
                                                className="pl-10 text-sm"
                                            />
                                        </div>

                                        {/* Risk Filter Chips */}
                                        <div className="flex flex-wrap gap-2">
                                            {['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'NO_RISK'].map(risk => {
                                                const riskLevelKey = risk as RiskLevel; // 明确 key 的类型
                                                const count = getRiskCountFromStatistics(riskLevelKey);
                                                const isActive = riskFilter.includes(riskLevelKey);
                                                return (
                                                    <button
                                                        key={risk}
                                                        onClick={() => handleRiskFilterChange(riskLevelKey)} // 传递明确类型的参数
                                                        className={`px-2 py-1 rounded-full text-xs border transition-all ${
                                                            isActive
                                                                ? getRiskBadgeColor(riskLevelKey) + ' shadow-sm'
                                                                : 'bg-gray-100 text-gray-600 border-gray-200 hover:bg-gray-200'
                                                        }`}
                                                    >
                                                        {getRiskLabel(riskLevelKey)} ({count})
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                {/* Article TOC for comparison mode */}
                                {viewMode === 'comparison' && (
                                    <div className="space-y-3">
                                        <div className="relative">
                                            <Search
                                                className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400"/>
                                            <Input
                                                placeholder="搜索段落..."
                                                value={searchTerm}
                                                onChange={(e) => setSearchTerm(e.target.value)}
                                                className="pl-10 text-sm"
                                            />
                                        </div>
                                    </div>
                                )}
                            </CardHeader>
                            <CardContent className="p-0">
                                <ScrollArea className="h-96">
                                    <div className="space-y-1 p-4">
                                        {viewMode === 'report' ? (
                                            filteredSections.map((section) => (
                                                <button
                                                    key={section.id}
                                                    onClick={() => setSelectedSection(section.id)}
                                                    className={`w-full text-left p-3 rounded-lg transition-all group hover:bg-gray-50 ${
                                                        selectedSection === section.id ? 'bg-blue-50 border border-blue-200' : ''
                                                    }`}
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex-1">
                                                            <div className="font-medium text-sm">{section.title}</div>
                                                            <div className="text-xs text-gray-500 mt-1 line-clamp-2">
                                                                {section.summary}
                                                            </div>
                                                        </div>
                                                        <div className="flex flex-col items-end space-y-1 ml-2">
                                                            <Badge
                                                                className={`${getRiskBadgeColor(section.riskLevel)} text-xs`}>
                                                                {getRiskLabel(section.riskLevel)}
                                                            </Badge>
                                                            {selectedSection === section.id && (
                                                                <ChevronRight className="h-3 w-3 text-blue-600"/>
                                                            )}
                                                        </div>
                                                    </div>
                                                </button>
                                            ))
                                        ) : (
                                            // Article paragraphs for comparison mode
                                            articleData.paragraphs.map((paragraph, index) => (
                                                <button
                                                    key={paragraph.id}
                                                    onClick={() => handleParagraphClick(paragraph.id)}
                                                    className={`w-full text-left p-3 rounded-lg transition-all group hover:bg-gray-50 ${
                                                        selectedParagraph === paragraph.id ? 'bg-blue-50 border border-blue-200' : ''
                                                    }`}
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex-1">
                                                            <div className="font-medium text-sm">段落 {index + 1}</div>
                                                            <div className="text-xs text-gray-500 mt-1 line-clamp-2">
                                                                {paragraph.originalContent.substring(0, 50)}...
                                                            </div>
                                                        </div>
                                                        <div className="flex flex-col items-end space-y-1 ml-2">
                                                            {paragraph.hasChanges && (
                                                                <Badge
                                                                    className="bg-yellow-100 text-yellow-800 border-yellow-200 text-xs">
                                                                    已修改
                                                                </Badge>
                                                            )}
                                                            {selectedParagraph === paragraph.id && (
                                                                <ChevronRight className="h-3 w-3 text-blue-600"/>
                                                            )}
                                                        </div>
                                                    </div>
                                                </button>
                                            ))
                                        )}
                                    </div>
                                </ScrollArea>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Main Content */}
                    <div className={`${showChatSidebar ? 'col-span-6' : 'col-span-9'}`}>
                        <div className="space-y-6">
                            {/* Report View */}
                            {viewMode === 'report' && (
                                <>
                                    {/* Summary Card */}
                                    {selectedSection === 'overview' && (
                                        <Card>
                                            <CardHeader>
                                                <CardTitle className="flex items-center space-x-2">
                                                    <TrendingUp className="h-5 w-5"/>
                                                    <span>审查摘要</span>
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent className="space-y-4">
                                                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                                                    <div
                                                        className="text-center p-4 bg-red-50 rounded-lg border border-red-200">
                                                        <div
                                                            className="text-2xl font-medium text-red-900">{reportData.statistics.critical}</div>
                                                        <div className="text-red-700 text-sm">严重风险</div>
                                                    </div>
                                                    <div
                                                        className="text-center p-4 bg-orange-50 rounded-lg border border-orange-200">
                                                        <div
                                                            className="text-2xl font-medium text-orange-900">{reportData.statistics.high}</div>
                                                        <div className="text-orange-700 text-sm">高风险</div>
                                                    </div>
                                                    <div
                                                        className="text-center p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                                                        <div
                                                            className="text-2xl font-medium text-yellow-900">{reportData.statistics.medium}</div>
                                                        <div className="text-yellow-700 text-sm">中等风险</div>
                                                    </div>
                                                    <div
                                                        className="text-center p-4 bg-blue-50 rounded-lg border border-blue-200">
                                                        <div
                                                            className="text-2xl font-medium text-blue-900">{reportData.statistics.low}</div>
                                                        <div className="text-blue-700 text-sm">低风险</div>
                                                    </div>
                                                    <div
                                                        className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
                                                        <div
                                                            className="text-2xl font-medium text-green-900">{reportData.statistics.noIssue}</div>
                                                        <div className="text-green-700 text-sm">无风险</div>
                                                    </div>
                                                </div>

                                                <Separator/>

                                                <div>
                                                    <h4 className="font-medium mb-3 flex items-center">
                                                        <Target className="h-4 w-4 mr-2"/>
                                                        关键发现
                                                    </h4>
                                                    <div className="space-y-2">
                                                        {reportData.statistics.keyFindings.map((finding, index) => (
                                                            <div key={index} className="flex items-start space-x-2">
                                                                <div
                                                                    className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                                                                <p className="text-sm text-gray-700">{finding}</p>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>

                                                <div>
                                                    <h4 className="font-medium mb-3 flex items-center">
                                                        <CheckCircle className="h-4 w-4 mr-2"/>
                                                        核心建议
                                                    </h4>
                                                    <div className="space-y-2">
                                                        {reportData.statistics.recommendations.map((rec, index) => (
                                                            <div key={index} className="flex items-start space-x-2">
                                                                <div
                                                                    className="w-2 h-2 bg-green-600 rounded-full mt-2 flex-shrink-0"></div>
                                                                <p className="text-sm text-gray-700">{rec}</p>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>

                                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                                    <h4 className="font-medium text-blue-900 mb-2">审查总结</h4>
                                                    <p className="text-blue-800 text-sm">{reportData.summary}</p>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    )}

                                    {/* Section Content */}
                                    {selectedSection !== 'overview' && (() => {
                                        const section = reportData?.ruleResults?.find(s => s.id === selectedSection);
                                        if (!section) return null;

                                        return (
                                            <Card>
                                                <CardHeader>
                                                    <div className="flex items-center justify-between">
                                                        <CardTitle className="flex items-center space-x-2">
                                                            <Shield className="h-5 w-5"/>
                                                            <span>{section.title}</span>
                                                            <Badge className={getRiskBadgeColor(section.riskLevel)}>
                                                                {getRiskLabel(section.riskLevel)}
                                                            </Badge>
                                                        </CardTitle>
                                                    </div>
                                                    <p className="text-gray-600 text-sm mt-2">{section.summary}</p>
                                                </CardHeader>
                                                <CardContent className="space-y-6">
                                                    {/* Findings */}
                                                    <div>
                                                        <h4 className="font-medium mb-4 flex items-center">
                                                            <AlertTriangle className="h-4 w-4 mr-2"/>
                                                            发现内容 ({section.findings.length})
                                                        </h4>
                                                        <div className="space-y-4">
                                                            {section.findings.map((finding, index) => (
                                                                <div key={index}
                                                                     className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                                                                    <div className="flex items-start justify-between">
                                                                        <div className="flex-1">
                                                                            <div
                                                                                className="flex items-center space-x-2 mb-2">
                                                                                <Badge
                                                                                    variant="outline"
                                                                                    className={`${getFindingTypeColor(finding.type)} text-xs`}
                                                                                >
                                                                                    {getFindingTypeLabel(finding.type)}
                                                                                </Badge>
                                                                                <div className={`h-2 w-2 rounded-full ${
                                                                                    finding.severity === 'high' ? 'bg-red-500' :
                                                                                        finding.severity === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                                                                                }`}></div>
                                                                            </div>
                                                                            <p className="text-gray-900 mb-3">{finding.description}</p>

                                                                            {/* Evidence Chips */}
                                                                            <div className="flex flex-wrap gap-2">
                                                                                {finding.evidence.map(evidenceId => {
                                                                                    const evidence = reportData?.evidences?.[evidenceId] || evidenceDatabase[evidenceId];
                                                                                    return (
                                                                                        <button
                                                                                            key={evidenceId}
                                                                                            onClick={() => handleEvidenceClick(evidenceId)}
                                                                                            className="inline-flex items-center px-2 py-1 bg-gray-100 hover:bg-blue-50 border border-gray-200 hover:border-blue-200 rounded-md text-xs text-gray-700 hover:text-blue-700 transition-colors"
                                                                                        >
                                                                                            <BookOpen
                                                                                                className="h-3 w-3 mr-1"/>
                                                                                            {evidence?.title || evidenceId}
                                                                                            <ExternalLink
                                                                                                className="h-3 w-3 ml-1"/>
                                                                                        </button>
                                                                                    );
                                                                                })}
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>

                                                    <Separator/>

                                                    {/* Recommendations */}
                                                    <div>
                                                        <h4 className="font-medium mb-4 flex items-center">
                                                            <CheckCircle className="h-4 w-4 mr-2"/>
                                                            改进建议 ({section.recommendations.length})
                                                        </h4>
                                                        <div className="space-y-3">
                                                            {section.recommendations.map((rec, index) => (
                                                                <Collapsible key={index}>
                                                                    <CollapsibleTrigger
                                                                        className="flex items-center justify-between w-full p-3 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 transition-colors"
                                                                        onClick={() => {
                                                                            const id = `${section.id}-${index}`;
                                                                            setExpandedRecommendations(prev =>
                                                                                prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
                                                                            );
                                                                        }}
                                                                    >
                                                                        <div
                                                                            className="flex items-start space-x-3 text-left">
                                                                            <div
                                                                                className="w-6 h-6 bg-green-600 text-white rounded-full flex items-center justify-center text-xs font-medium mt-0.5">
                                                                                {index + 1}
                                                                            </div>
                                                                            <p className="text-green-900 font-medium flex-1">{rec}</p>
                                                                        </div>
                                                                        <ChevronDown
                                                                            className={`h-4 w-4 text-green-600 transition-transform ${
                                                                                expandedRecommendations.includes(`${section.id}-${index}`) ? 'rotate-180' : ''
                                                                            }`}/>
                                                                    </CollapsibleTrigger>
                                                                    <CollapsibleContent className="mt-2 ml-12">
                                                                        <div
                                                                            className="p-3 bg-green-25 border border-green-100 rounded-lg text-sm text-green-800">
                                                                            <p>详细说明：{rec.length > 50 ? '这是该建议的详细实施方案和注意事项...' : '具体实施建议'}</p>
                                                                            <div
                                                                                className="mt-2 flex items-center space-x-2 text-xs">
                                                                                <Star className="h-3 w-3"/>
                                                                                <span>优先级：中等</span>
                                                                                <Clock className="h-3 w-3 ml-2"/>
                                                                                <span>预计时间：1-2周</span>
                                                                            </div>
                                                                        </div>
                                                                    </CollapsibleContent>
                                                                </Collapsible>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        );
                                    })()}
                                </>
                            )}

                            {/* Comparison View */}
                            {viewMode === 'comparison' && (
                                <div className="space-y-6">
                                    {/* Comparison Header */}
                                    <Card>
                                        <CardHeader>
                                            <CardTitle className="flex items-center space-x-2">
                                                <Eye className="h-5 w-5"/>
                                                <span>原文与修改对比</span>
                                            </CardTitle>
                                            <p className="text-gray-600 text-sm">
                                                左侧为原文，右侧为AI修改建议后的内容。点击左侧目录可定位到对应段落。
                                            </p>
                                        </CardHeader>
                                    </Card>

                                    {/* Comparison Content */}
                                    <div className="grid grid-cols-2 gap-6">
                                        {/* Original Content */}
                                        <Card>
                                            <CardHeader>
                                                <CardTitle className="text-base flex items-center space-x-2">
                                                    <FileText className="h-4 w-4"/>
                                                    <span>原文内容</span>
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent>
                                                <ScrollArea className="h-96">
                                                    <div className="space-y-4">
                                                        {articleData.paragraphs.map((paragraph, index) => (
                                                            <div
                                                                key={paragraph.id}
                                                                id={`original-${paragraph.id}`}
                                                                className={`p-3 rounded-lg border transition-all ${
                                                                    selectedParagraph === paragraph.id
                                                                        ? 'bg-blue-50 border-blue-200 ring-2 ring-blue-200'
                                                                        : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                                                                }`}
                                                            >
                                                                <div className="flex items-center justify-between mb-2">
                                                                    <span
                                                                        className="text-xs font-medium text-gray-500">段落 {index + 1}</span>
                                                                    {paragraph.hasChanges && (
                                                                        <Badge
                                                                            className="bg-yellow-100 text-yellow-800 border-yellow-200 text-xs">
                                                                            有修改
                                                                        </Badge>
                                                                    )}
                                                                </div>
                                                                <p className="text-sm text-gray-900 leading-relaxed">
                                                                    {paragraph.originalContent}
                                                                </p>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </ScrollArea>
                                            </CardContent>
                                        </Card>

                                        {/* Modified Content */}
                                        <Card>
                                            <CardHeader>
                                                <CardTitle className="text-base flex items-center space-x-2">
                                                    <Zap className="h-4 w-4"/>
                                                    <span>修改后内容</span>
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent>
                                                <ScrollArea className="h-96">
                                                    <div className="space-y-4">
                                                        {articleData.paragraphs.map((paragraph, index) => (
                                                            <div
                                                                key={paragraph.id}
                                                                className={`p-3 rounded-lg border transition-all ${
                                                                    selectedParagraph === paragraph.id
                                                                        ? 'bg-green-50 border-green-200 ring-2 ring-green-200'
                                                                        : paragraph.hasChanges
                                                                            ? 'bg-green-25 border-green-100'
                                                                            : 'bg-gray-50 border-gray-200'
                                                                }`}
                                                            >
                                                                <div className="flex items-center justify-between mb-2">
                                                                    <span
                                                                        className="text-xs font-medium text-gray-500">段落 {index + 1}</span>
                                                                    {paragraph.hasChanges ? (
                                                                        <Badge
                                                                            className="bg-green-100 text-green-800 border-green-200 text-xs">
                                                                            已优化
                                                                        </Badge>
                                                                    ) : (
                                                                        <Badge
                                                                            className="bg-gray-100 text-gray-600 border-gray-200 text-xs">
                                                                            无修改
                                                                        </Badge>
                                                                    )}
                                                                </div>
                                                                <p className="text-sm text-gray-900 leading-relaxed">
                                                                    {paragraph.modifiedContent || paragraph.originalContent}
                                                                </p>
                                                                {paragraph.hasChanges && paragraph.changeReason && (
                                                                    <div
                                                                        className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded text-xs text-blue-800">
                                                                        <strong>修改原因：</strong>{paragraph.changeReason}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        ))}
                                                    </div>
                                                </ScrollArea>
                                            </CardContent>
                                        </Card>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Chat Sidebar */}
                    {showChatSidebar && (
                        <div className="col-span-3">
                            <Card className="sticky top-24 h-[calc(100vh-6rem)]">
                                <CardHeader>
                                    <CardTitle className="text-base flex items-center justify-between">
                                        <span>报告对话</span>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => setShowChatSidebar(false)}
                                        >
                                            ×
                                        </Button>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="p-0 flex flex-col h-full">
                                    {/* Chat Messages */}
                                    <ScrollArea className="flex-1 p-4">
                                        <div className="space-y-4">
                                            {chatMessages.map((message) => (
                                                <div key={message.id}
                                                     className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                                    <div className={`max-w-xs p-3 rounded-lg ${
                                                        message.role === 'user'
                                                            ? 'bg-blue-600 text-white'
                                                            : 'bg-gray-100 text-gray-900'
                                                    }`}>
                                                        <div className="flex items-center space-x-2 mb-1">
                                                            {message.role === 'user' ? (
                                                                <User className="h-3 w-3"/>
                                                            ) : (
                                                                <Bot className="h-3 w-3"/>
                                                            )}
                                                            <span className="text-xs opacity-75">
                                {new Date(message.timestamp).toLocaleTimeString()}
                              </span>
                                                        </div>
                                                        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </ScrollArea>

                                    {/* Chat Input */}
                                    <div className="p-4 border-t border-gray-200">
                                        <div className="flex space-x-2">
                                            <Textarea
                                                placeholder="询问关于报告的问题..."
                                                value={newMessage}
                                                onChange={(e) => setNewMessage(e.target.value)}
                                                onKeyPress={(e) => {
                                                    if (e.key === 'Enter' && !e.shiftKey) {
                                                        e.preventDefault();
                                                        handleSendMessage();
                                                    }
                                                }}
                                                className="flex-1 resize-none"
                                                rows={2}
                                            />
                                            <Button
                                                size="sm"
                                                onClick={handleSendMessage}
                                                disabled={!newMessage.trim()}
                                            >
                                                <Send className="h-4 w-4"/>
                                            </Button>
                                        </div>
                                        <p className="text-xs text-gray-500 mt-2">
                                            按 Enter 发送，Shift+Enter 换行
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    )}
                </div>
            </div>

            {/* Evidence Drawer */}
            <Sheet open={showEvidenceDrawer} onOpenChange={setShowEvidenceDrawer}>
                <SheetContent side="right" className="w-[500px] sm:w-[540px] mr-6 my-6 h-[calc(100vh-3rem)] rounded-xl border shadow-2xl overflow-y-auto">
                    <SheetHeader className="pb-6">
                        <div className="flex items-center space-x-2">
                            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                                <BookOpen className="h-5 w-5 text-white"/>
                            </div>
                            <div>
                                <SheetTitle className="text-xl">证据详情</SheetTitle>
                                <SheetDescription className="text-base">
                                    查看选中证据的详细信息和说明
                                </SheetDescription>
                            </div>
                        </div>
                    </SheetHeader>
                    {selectedEvidence && (reportData?.evidences?.[selectedEvidence] || evidenceDatabase[selectedEvidence as keyof typeof evidenceDatabase]) && (() => {
                        const evidence = reportData?.evidences?.[selectedEvidence] || evidenceDatabase[selectedEvidence as keyof typeof evidenceDatabase];
                        if (!evidence) return null;
                        
                        return (
                            <div className="space-y-6 mt-2 px-1">
                                {/* 第一部分：证据类型和标题 - 渐变背景卡片 */}
                                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-xl border-l-4 border-r-4 border-y border-blue-400 shadow-sm">
                                    <Badge variant="outline" className="mb-3 bg-white border-blue-300 text-blue-700 px-3 py-1">
                                        {evidence.type === 'rule' ? (
                                            <>
                                                <Shield className="h-3 w-3 mr-1.5 inline"/>
                                                系统规则
                                            </>
                                        ) : evidence.type === 'analysis' ? (
                                            <>
                                                <Zap className="h-3 w-3 mr-1.5 inline"/>
                                                AI分析
                                            </>
                                        ) : evidence.type === 'benchmark' ? (
                                            <>
                                                <TrendingUp className="h-3 w-3 mr-1.5 inline"/>
                                                基准数据
                                            </>
                                        ) : (
                                            <>
                                                <BookOpen className="h-3 w-3 mr-1.5 inline"/>
                                                知识库
                                            </>
                                        )}
                                    </Badge>
                                    <h3 className="font-semibold text-xl mb-2 text-gray-900">{evidence.title}</h3>
                                    <p className="text-gray-700 leading-relaxed">{evidence.description}</p>
                                </div>

                                <Separator className="my-6"/>

                                {/* 第二部分：详细内容 - 带左右边框 */}
                                <div className="space-y-3">
                                    <div className="flex items-center space-x-2">
                                        <div className="h-8 w-1 bg-blue-600 rounded-full"></div>
                                        <h4 className="font-semibold text-lg text-gray-900">详细内容</h4>
                                    </div>
                                    <div className="bg-gray-50 p-5 rounded-xl border-l-4 border-r-4 border-y border-gray-400 ml-4">
                                        <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{evidence.content}</p>
                                    </div>
                                </div>

                                {/* 第三部分：元数据信息卡片 */}
                                <div className="bg-blue-50 p-4 rounded-xl border-l-4 border-r-4 border-y border-blue-400 ml-4">
                                    <div className="flex items-start space-x-3">
                                        <Info className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0"/>
                                        <div className="space-y-2 flex-1">
                                            <p className="text-sm text-blue-900 font-medium">来源信息</p>
                                            <div className="flex items-center space-x-2 text-sm text-blue-700">
                                                <BookOpen className="h-4 w-4"/>
                                                <span>此证据来自系统知识库</span>
                                            </div>
                                            <div className="flex items-center space-x-2 text-sm text-blue-700">
                                                <Clock className="h-4 w-4"/>
                                                <span>最后更新: {new Date().toLocaleDateString('zh-CN')}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* 第四部分：操作按钮 */}
                                <div className="flex space-x-3 pt-4 ml-4">
                                    <Button variant="outline" className="flex-1 hover:bg-blue-50 hover:border-blue-300 transition-colors"
                                            onClick={() => setShowEvidenceDrawer(false)}>
                                        <ExternalLink className="h-4 w-4 mr-2"/>
                                        查看完整规则
                                    </Button>
                                    <Button variant="outline" className="flex-1 hover:bg-yellow-50 hover:border-yellow-300 transition-colors">
                                        <Star className="h-4 w-4 mr-2"/>
                                        收藏证据
                                    </Button>
                                </div>
                            </div>
                        );
                    })()}
                </SheetContent>
            </Sheet>

            {/* Export Progress Dialog */}
            {isExporting && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <Card className="w-96">
                        <CardContent className="p-6 text-center">
                            <FileDown className="h-12 w-12 mx-auto mb-4 text-blue-600"/>
                            <h3 className="font-medium mb-2">正在导出报告</h3>
                            <p className="text-gray-600 text-sm mb-4">
                                正在生成 {exportFormat.toUpperCase()} 格式的报告文件...
                            </p>
                            <Progress value={66} className="w-full"/>
                            <p className="text-xs text-gray-500 mt-2">
                                包含证据和建议 • 预计 30 秒完成
                            </p>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    );
}