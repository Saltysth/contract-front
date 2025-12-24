/**
 * 前端路由配置模块
 * 集中管理所有路由配置和元信息
 */

import React from 'react';
import { RouteObject } from 'react-router-dom';
import { Home, List, Settings, FileText, BarChart3, GitCompare, User } from 'lucide-react';

// 懒加载组件
const Dashboard = React.lazy(() => import('../components/Dashboard').then(m => ({ default: m.Dashboard })));
const ContractWizard = React.lazy(() => import('../components/ContractWizard').then(m => ({ default: m.ContractWizard })));
const TaskList = React.lazy(() => import('../components/TaskList').then(m => ({ default: m.TaskList })));
const TaskDetails = React.lazy(() => import('../components/TaskDetailsSimple').then(m => ({ default: m.TaskDetailsSimple })));
const ReportPage = React.lazy(() => import('../components/ReportPage').then(m => ({ default: m.ReportPage })));
const ComparisonPage = React.lazy(() => import('../components/ComparisonPage').then(m => ({ default: m.ComparisonPage })));
const ConfigManagement = React.lazy(() => import('../components/ConfigManagement').then(m => ({ default: m.ConfigManagement })));
const ProfilePage = React.lazy(() => import('../components/ProfilePage').then(m => ({ default: m.ProfilePage })));
const LoginPage = React.lazy(() => import('../pages/LoginPage'));
const RegisterPage = React.lazy(() => import('../pages/RegisterPage'));

/**
 * 路由元信息接口
 */
export interface RouteMeta {
  // 路由标题
  title: string;
  // 路由描述
  description?: string;
  // 路由图标
  icon?: React.ComponentType<{ className?: string }>;
  // 是否需要认证
  requireAuth?: boolean;
  // 是否在导航中显示
  showInNav?: boolean;
  // 导航排序
  navOrder?: number;
  // 面包屑
  breadcrumb?: string[];
  // 是否保持活跃（缓存）
  keepAlive?: boolean;
}

/**
 * 扩展的路由配置接口
 */
export interface AppRouteObject extends Omit<RouteObject, 'children'> {
  // 路由元信息
  meta?: RouteMeta;
  // 子路由
  children?: AppRouteObject[];
}

/**
 * 主要路由配置
 */
export const routes: AppRouteObject[] = [
  {
    path: '/login',
    element: <LoginPage />,
    meta: {
      title: '登录',
      description: '登录您的账户',
      showInNav: false,
    },
  },
  {
    path: '/register',
    element: <RegisterPage />,
    meta: {
      title: '注册',
      description: '创建新账户',
      showInNav: false,
    },
  },
  {
    path: '/',
    element: <Dashboard />,
    meta: {
      title: '仪表板',
      description: '查看合同审查统计和最近任务',
      icon: Home,
      showInNav: true,
      navOrder: 1,
      breadcrumb: ['首页', '仪表板'],
    },
  },
  {
    path: '/contracts/new',
    element: <ContractWizard />,
    meta: {
      title: '新建审查任务',
      description: '创建新的合同审查任务',
      icon: FileText,
      showInNav: false,
      breadcrumb: ['首页', '新建审查任务'],
    },
  },
  {
    path: '/tasks',
    element: <TaskList />,
    meta: {
      title: '任务中心',
      description: '查看和管理所有审查任务',
      icon: List,
      showInNav: true,
      navOrder: 2,
      breadcrumb: ['首页', '任务中心'],
      keepAlive: true,
    },
  },
  {
    path: '/tasks/:id',
    element: <TaskDetails />,
    meta: {
      title: '任务详情',
      description: '查看任务的详细信息和进度',
      showInNav: false,
      breadcrumb: ['首页', '任务中心', '任务详情'],
    },
  },
  {
    path: '/reports/:taskId',
    element: <ReportPage />,
    meta: {
      title: '审查报告',
      description: '查看合同审查报告和AI分析',
      icon: BarChart3,
      showInNav: false,
      breadcrumb: ['首页', '任务中心', '审查报告'],
    },
  },
  {
    path: '/comparison/:taskId',
    element: <ComparisonPage />,
    meta: {
      title: '文章对比',
      description: '对比合同版本差异',
      icon: GitCompare,
      showInNav: false,
      breadcrumb: ['首页', '任务中心', '文章对比'],
    },
  },
  {
    path: '/config',
    element: <ConfigManagement />,
    meta: {
      title: '配置管理',
      description: '管理审查规则、提示词和知识库',
      icon: Settings,
      showInNav: true,
      navOrder: 3,
      breadcrumb: ['首页', '配置管理'],
      keepAlive: true,
    },
  },
  {
    path: '/profile',
    element: <ProfilePage />,
    meta: {
      title: '个人中心',
      description: '查看和管理个人信息',
      icon: User,
      showInNav: false,
      requireAuth: true,
      breadcrumb: ['首页', '个人中心'],
    },
  },
];

/**
 * 错误页面路由配置
 */
export const errorRoutes: AppRouteObject[] = [
  {
    path: '/404',
    element: <NotFoundPage />,
    meta: {
      title: '页面不存在',
      showInNav: false,
    },
  },
  {
    path: '/403',
    element: <ForbiddenPage />,
    meta: {
      title: '无权访问',
      showInNav: false,
    },
  },
  {
    path: '/500',
    element: <ServerErrorPage />,
    meta: {
      title: '服务器错误',
      showInNav: false,
    },
  },
];

/**
 * 404页面组件
 */
function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-6xl text-gray-900 mb-4">404</h1>
        <p className="text-xl text-gray-600 mb-8">页面不存在</p>
        <a href="/" className="text-blue-600 hover:text-blue-700">
          返回首页
        </a>
      </div>
    </div>
  );
}

/**
 * 403页面组件
 */
function ForbiddenPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-6xl text-gray-900 mb-4">403</h1>
        <p className="text-xl text-gray-600 mb-8">无权访问此页面</p>
        <a href="/" className="text-blue-600 hover:text-blue-700">
          返回首页
        </a>
      </div>
    </div>
  );
}

/**
 * 500页面组件
 */
function ServerErrorPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-6xl text-gray-900 mb-4">500</h1>
        <p className="text-xl text-gray-600 mb-8">服务器错误</p>
        <a href="/" className="text-blue-600 hover:text-blue-700">
          返回首页
        </a>
      </div>
    </div>
  );
}

/**
 * 获取所有路由（包括错误页面）
 */
export function getAllRoutes(): AppRouteObject[] {
  return [...routes, ...errorRoutes];
}

/**
 * 获取导航路由（仅显示在导航中的路由）
 */
export function getNavRoutes(): AppRouteObject[] {
  return routes
    .filter(route => route.meta?.showInNav)
    .sort((a, b) => (a.meta?.navOrder || 0) - (b.meta?.navOrder || 0));
}

/**
 * 根据路径获取路由配置
 */
export function getRouteByPath(path: string): AppRouteObject | undefined {
  return routes.find(route => route.path === path);
}

/**
 * 根据路径获取路由元信息
 */
export function getRouteMetaByPath(path: string): RouteMeta | undefined {
  return getRouteByPath(path)?.meta;
}

/**
 * 根据路径获取面包屑
 */
export function getBreadcrumbByPath(path: string): string[] {
  const route = getRouteByPath(path);
  return route?.meta?.breadcrumb || [];
}

/**
 * 路由守卫Hook
 */
export function useRouteGuard() {
  // TODO: 实现路由守卫逻辑
  // 例如：认证检查、权限验证等
  return {
    canActivate: (route: AppRouteObject) => {
      // 检查是否需要认证
      if (route.meta?.requireAuth) {
        // TODO: 检查用户是否已登录
        return true;
      }
      return true;
    },
  };
}

/**
 * 路由路径常量
 * 用于类型安全的路由跳转
 */
export const ROUTES = {
  HOME: '/',
  DASHBOARD: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  CONTRACT_NEW: '/contracts/new',
  TASKS: '/tasks',
  TASK_DETAIL: (id: string) => `/tasks/${id}`,
  REPORT: (taskId: string) => `/reports/${taskId}`,
  COMPARISON: (taskId: string) => `/comparison/${taskId}`,
  CONFIG: '/config',
  CONFIG_TAB: (tab: string) => `/config?tab=${tab}`,
  PROFILE: '/profile',
  NOT_FOUND: '/404',
  FORBIDDEN: '/403',
  SERVER_ERROR: '/500',
} as const;

/**
 * 路由跳转辅助函数
 */
export const routerHelper = {
  // 跳转到仪表板
  toDashboard: () => ROUTES.DASHBOARD,

  // 跳转到任务列表
  toTasks: () => ROUTES.TASKS,

  // 跳转到任务详情
  toTaskDetail: (id: string) => ROUTES.TASK_DETAIL(id),

  // 跳转到新建合同
  toNewContract: () => ROUTES.CONTRACT_NEW,

  // 跳转到报告页面
  toReport: (taskId: string) => ROUTES.REPORT(taskId),

  // 跳转到对比页面
  toComparison: (taskId: string) => ROUTES.COMPARISON(taskId),

  // 跳转到配置管理
  toConfig: (tab?: string) => tab ? ROUTES.CONFIG_TAB(tab) : ROUTES.CONFIG,

  // 跳转到个人中心
  toProfile: () => ROUTES.PROFILE,
};

export default {
  routes,
  errorRoutes,
  getAllRoutes,
  getNavRoutes,
  getRouteByPath,
  getRouteMetaByPath,
  getBreadcrumbByPath,
  ROUTES,
  routerHelper,
};
