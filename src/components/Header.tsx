import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { FileText, Plus, Bell } from 'lucide-react';
import { getNavRoutes, ROUTES } from '../routes';
import { APP_CONFIG } from '../config';
import { UserMenu } from './UserMenu';

export function Header() {
  const location = useLocation();
  const navRoutes = getNavRoutes();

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
              {navRoutes.map((route) => {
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
                    {route.path === ROUTES.TASKS && (
                      <Badge variant="outline" className="ml-1 text-xs">3</Badge>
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
            <Button asChild className="bg-blue-600 hover:bg-blue-700">
              <Link to={ROUTES.CONTRACT_NEW} className="flex items-center space-x-2">
                <Plus className="h-4 w-4" />
                <span>新建审查任务</span>
              </Link>
            </Button>
            <UserMenu />
          </div>
        </div>
      </div>
    </header>
  );
}