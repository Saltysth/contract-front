/**
 * 用户菜单组件
 * 
 * 功能：
 * - 已登录：显示用户名 + 下拉菜单（个人中心、退出登录）
 * - 未登录：显示"登录"按钮，点击跳转到登录页
 * - 游客标识
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { Button } from './ui/button';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Badge } from './ui/badge';
import { User, LogOut, Settings, LogIn } from 'lucide-react';
import { toast } from 'sonner';

export function UserMenu() {
  const { user, isAuthenticated, isGuest, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('已退出登录');
      navigate('/login');
    } catch (error) {
      console.error('退出登录失败:', error);
      toast.error('退出登录失败');
    }
  };

  const handleProfileClick = () => {
    toast.info('个人中心即将上线，敬请期待');
  };

  const handleSettingsClick = () => {
    toast.info('账户设置即将上线，敬请期待');
  };

  // 未登录状态 - 跳转到登录页
  if (!isAuthenticated || !user) {
    return (
      <Button
        variant="default"
        size="sm"
        onClick={() => navigate('/login')}
        className="flex items-center gap-2"
      >
        <LogIn className="w-4 h-4" />
        登录
      </Button>
    );
  }

  // 已登录状态
  const displayName = user.nickname || user.username;
  const initials = displayName.slice(0, 2).toUpperCase();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="flex items-center gap-2 px-3">
          <Avatar className="w-8 h-8">
            <AvatarImage src={user.avatar} alt={displayName} />
            <AvatarFallback className="bg-blue-100 text-blue-600">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col items-start">
            <span className="text-sm font-medium">{displayName}</span>
            {isGuest && (
              <Badge variant="secondary" className="text-xs px-1 py-0 h-4">
                游客
              </Badge>
            )}
          </div>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>
          <div className="flex flex-col space-y-1">
            <p className="font-medium">{displayName}</p>
            {user.email && (
              <p className="text-xs text-gray-500">{user.email}</p>
            )}
            {isGuest && (
              <Badge variant="outline" className="text-xs w-fit">
                游客模式
              </Badge>
            )}
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        <DropdownMenuItem onClick={handleProfileClick} className="cursor-pointer">
          <User className="mr-2 h-4 w-4" />
          <span>个人中心</span>
        </DropdownMenuItem>

        <DropdownMenuItem onClick={handleSettingsClick} className="cursor-pointer">
          <Settings className="mr-2 h-4 w-4" />
          <span>账户设置</span>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          onClick={handleLogout}
          className="cursor-pointer text-red-600 focus:text-red-600"
        >
          <LogOut className="mr-2 h-4 w-4" />
          <span>退出登录</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
