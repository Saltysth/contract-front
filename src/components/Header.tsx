import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { FileText, Plus, Bell } from 'lucide-react';
import { getNavRoutes, ROUTES } from '../routes';
import { APP_CONFIG } from '../config';
import { UserMenu } from './UserMenu';
import { useAuth } from '../contexts/AuthContext';
import { checkRole } from '../utils/permission';
import { toast } from 'sonner';
import { getTaskHistory } from '../services/api';
import { TASK_COUNT_CHANGED_EVENT } from '../utils/taskEvents';

export function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const navRoutes = getNavRoutes();
  const { user, isAuthenticated, isGuest, canCreateTask } = useAuth();
  const [taskCount, setTaskCount] = useState<number>(0);

  // 获取任务数量（只在任务历史页面时）
  useEffect(() => {
    const fetchTaskCount = async () => {
      try {
        const response = await getTaskHistory({ pageNum: 1, pageSize: 1 });
        setTaskCount(response.total || 0);
      } catch (error) {
        console.error('Failed to fetch task count:', error);
        setTaskCount(0);
      }
    };

    // 只在任务历史页面时获取任务数量
    if (location.pathname === ROUTES.TASKS || location.pathname.startsWith(ROUTES.TASKS)) {
      fetchTaskCount();
    } else {
      setTaskCount(0);
    }

    // 监听任务数量变化事件
    const handleTaskCountChanged = () => {
      if (location.pathname === ROUTES.TASKS || location.pathname.startsWith(ROUTES.TASKS)) {
        fetchTaskCount();
      }
    };

    window.addEventListener(TASK_COUNT_CHANGED_EVENT, handleTaskCountChanged);

    // 清理函数：移除事件监听器
    return () => {
      window.removeEventListener(TASK_COUNT_CHANGED_EVENT, handleTaskCountChanged);
    };
  }, [location.pathname]);

  // 过滤导航路由：配置管理只对 admin 角色显示
  const filteredNavRoutes = navRoutes.filter(route => {
    // 如果是配置管理路由，检查是否有 admin 角色
    if (route.path === ROUTES.CONFIG) {
      return checkRole(user, 'admin');
    }
    return true;
  });

  // 处理新建任务按钮点击
  const handleCreateTask = () => {
    if (!canCreateTask) {
      toast.error('当前用户无权限操作，请联系管理员', {
        position: 'top-right',
        duration: 3000,
      });
      return;
    }
    navigate(ROUTES.CONTRACT_NEW);
  };

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between py-4">
          <div className="flex items-center space-x-8">
            <Link to={ROUTES.HOME} className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <FileText className="h-6 w-6 text-white" />
              </div>
              <div>
                <span className="text-xl font-semibold text-gray-900">{APP_CONFIG.APP_NAME}</span>
                <div className="text-xs text-gray-500">{APP_CONFIG.APP_DESCRIPTION}</div>
              </div>
            </Link>
            
            <nav className="flex items-center space-x-1">
              {filteredNavRoutes.map((route) => {
                const Icon = route.meta?.icon;
                const isActive = route.path === ROUTES.HOME 
                  ? location.pathname === ROUTES.HOME
                  : location.pathname.startsWith(route.path!);
                
                return (
                  <Link
                    key={route.path}
                    to={route.path!}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                    }`}
                  >
                    {Icon && <Icon className="h-4 w-4" />}
                    <span>{route.meta?.title}</span>
                    {route.path === ROUTES.TASKS && taskCount > 0 && (
                      <Badge variant="outline" className="ml-1 text-xs">{taskCount}</Badge>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>
          
          <div className="flex items-center space-x-3">
            <Button variant="ghost" size="sm">
              <Bell className="h-4 w-4" />
            </Button>
            <Button 
              onClick={handleCreateTask}
              disabled={!canCreateTask}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              <span>新建审查任务</span>
            </Button>
            <UserMenu />
          </div>
        </div>
      </div>
    </header>
  );
}