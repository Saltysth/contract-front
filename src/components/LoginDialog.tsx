/**
 * 登录对话框
 * 
 * 功能：
 * - 用户名/邮箱/手机号登录
 * - 密码验证
 * - 游客登录
 * - 跳转注册
 */

import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { validatePassword } from '../utils/crypto';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Alert, AlertDescription } from './ui/alert';
import { Loader2, LogIn, UserCircle, AlertCircle } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface LoginDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSwitchToRegister: () => void;
}

export function LoginDialog({ open, onOpenChange, onSwitchToRegister }: LoginDialogProps) {
  const { login, guestLogin } = useAuth();
  const [loading, setLoading] = useState(false);
  const [guestLoading, setGuestLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // 验证表单
    if (!formData.username.trim()) {
      setError('请输入用户名/邮箱/手机号');
      return;
    }

    if (!formData.password) {
      setError('请输入密码');
      return;
    }

    const passwordValidation = validatePassword(formData.password);
    if (!passwordValidation.valid) {
      setError(passwordValidation.message || '密码格式不正确');
      return;
    }

    setLoading(true);
    try {
      await login(formData.username.trim(), formData.password);
      toast.success('登录成功');
      onOpenChange(false);
      // 重置表单
      setFormData({ username: '', password: '' });
    } catch (err: any) {
      console.error('登录失败:', err);
      setError(err.message || '登录失败，请检查用户名和密码');
    } finally {
      setLoading(false);
    }
  };

  const handleGuestLogin = async () => {
    setError('');
    setGuestLoading(true);
    try {
      await guestLogin();
      toast.success('游客登录成功');
      onOpenChange(false);
    } catch (err: any) {
      console.error('游客登录失败:', err);
      setError(err.message || '游客登录失败，请稍后重试');
    } finally {
      setGuestLoading(false);
    }
  };

  const handleSwitchToRegister = () => {
    onOpenChange(false);
    // 延迟一下，等对话框关闭动画完成
    setTimeout(() => {
      onSwitchToRegister();
    }, 150);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <LogIn className="w-5 h-5" />
            登录
          </DialogTitle>
          <DialogDescription>
            登录您的账户，或使用游客模式体验
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="username">用户名 / 邮箱 / 手机号</Label>
            <Input
              id="username"
              type="text"
              placeholder="请输入用户名、邮箱或手机号"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              disabled={loading}
              autoComplete="username"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">密码</Label>
            <Input
              id="password"
              type="password"
              placeholder="请输入密码"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              disabled={loading}
              autoComplete="current-password"
            />
            <p className="text-xs text-gray-500">
              密码需要5-20个字符
            </p>
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            登录
          </Button>

          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-gray-500">或</span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={handleGuestLogin}
            disabled={guestLoading || loading}
          >
            {guestLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {!guestLoading && <UserCircle className="mr-2 h-4 w-4" />}
            游客登录
          </Button>

          <div className="text-center text-sm text-gray-600">
            还没有账户？{' '}
            <button
              type="button"
              onClick={handleSwitchToRegister}
              className="text-blue-600 hover:underline"
              disabled={loading}
            >
              立即注册
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
