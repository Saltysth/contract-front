# Java 合同审查平台

基于 React + TypeScript + Vite 构建的 AI 智能合同审查前端应用。

## 功能特性

- 合同上传与文件管理（UUID 存储）
- AI 智能审查任务创建与追踪
- 可配置的审查规则和提示词
- 详细的审查报告生成
- 合同版本对比
- 用户权限管理（支持访客模式）
- 操作日志记录

## 技术栈

- **React 18** + TypeScript
- **Vite** 构建工具
- **Tailwind CSS v4** + shadcn/ui 组件库
- **React Router v6** 路由管理
- **Axios** + JWT 双令牌认证

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 生产构建
npm run build
```

## 环境配置

创建 `.env.development` 文件：

```bash
VITE_API_BASE_URL=    # 开发环境留空，使用 Vite 代理
VITE_USE_MOCK=false   # 是否使用 mock 数据
```

## 项目结构

```
src/
├── components/       # React 组件
├── config/          # 配置文件
├── contexts/        # React Context（AuthContext）
├── pages/           # 页面组件
├── routes/          # 路由配置
├── services/        # API 服务
├── utils/           # 工具函数（http 客户端）
└── styles/          # 全局样式
```

## 开发说明

所有 API 函数集中在 `src/services/api.ts`，HTTP 请求使用 `src/utils/http.ts` 处理自动 token 刷新。

后端服务前缀：`/csr`（认证）、`/cm`（合同管理）、`/cfs`（文件存储）、`/cre`（审查引擎）。

## License

MIT
