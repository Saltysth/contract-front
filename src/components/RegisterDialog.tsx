/**
 * 注册对话框
 * 
 * 功能：
 * - 用户名、邮箱、密码注册
 * - 密码确认
 * - 表单验证
 * - 跳转登录
 */

import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { validateUsername, validateEmail, validatePassword } from '../utils/crypto';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Alert, AlertDescription } from './ui/alert';
import { Loader2, UserPlus, AlertCircle, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface RegisterDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSwitchToLogin: () => void;
}

export function RegisterDialog({ open, onOpenChange, onSwitchToLogin }: RegisterDialogProps) {
  const { register } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [fieldErrors, setFieldErrors] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const validateField = (field: string, value: string) => {
    let errorMsg = '';

    switch (field) {
      case 'username':
        const usernameValidation = validateUsername(value);
        if (!usernameValidation.valid) {
          errorMsg = usernameValidation.message || '';
        }
        break;
      
      case 'email':
        const emailValidation = validateEmail(value);
        if (!emailValidation.valid) {
          errorMsg = emailValidation.message || '';
        }
        break;
      
      case 'password':
        const passwordValidation = validatePassword(value);
        if (!passwordValidation.valid) {
          errorMsg = passwordValidation.message || '';
        }
        break;
      
      case 'confirmPassword':
        if (value !== formData.password) {
          errorMsg = '两次密码输入不一致';
        }
        break;
    }

    setFieldErrors(prev => ({ ...prev, [field]: errorMsg }));
    return !errorMsg;
  };

  const handleFieldChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // 清除该字段的错误
    setFieldErrors(prev => ({ ...prev, [field]: '' }));
  };

  const handleFieldBlur = (field: string, value: string) => {
    validateField(field, value);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // 验证所有字段
    const isUsernameValid = validateField('username', formData.username);
    const isEmailValid = validateField('email', formData.email);
    const isPasswordValid = validateField('password', formData.password);
    const isConfirmPasswordValid = validateField('confirmPassword', formData.confirmPassword);

    if (!isUsernameValid || !isEmailValid || !isPasswordValid || !isConfirmPasswordValid) {
      setError('请检查表单填写');
      return;
    }

    setLoading(true);
    try {
      await register(formData.username.trim(), formData.email.trim(), formData.password);
      toast.success('注册成功，已自动登录');
      onOpenChange(false);
      // 重置表单
      setFormData({ username: '', email: '', password: '', confirmPassword: '' });
      setFieldErrors({ username: '', email: '', password: '', confirmPassword: '' });
    } catch (err: any) {
      console.error('注册失败:', err);
      setError(err.message || '注册失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  const handleSwitchToLogin = () => {
    onOpenChange(false);
    // 延迟一下，等对话框关闭动画完成
    setTimeout(() => {
      onSwitchToLogin();
    }, 150);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="w-5 h-5" />
            注册
          </DialogTitle>
          <DialogDescription>
            创建您的账户，开始使用智能合同审查平台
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
            <Label htmlFor="reg-username">用户名 *</Label>
            <Input
              id="reg-username"
              type="text"
              placeholder="3-20个字符，仅字母、数字、下划线"
              value={formData.username}
              onChange={(e) => handleFieldChange('username', e.target.value)}
              onBlur={(e) => handleFieldBlur('username', e.target.value)}
              disabled={loading}
              autoComplete="username"
              className={fieldErrors.username ? 'border-red-500' : ''}
            />
            {fieldErrors.username && (
              <p className="text-xs text-red-500 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                {fieldErrors.username}
              </p>
            )}
            {!fieldErrors.username && formData.username && (
              <p className="text-xs text-green-600 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                用户名可用
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="reg-email">邮箱 *</Label>
            <Input
              id="reg-email"
              type="email"
              placeholder="请输入邮箱地址"
              value={formData.email}
              onChange={(e) => handleFieldChange('email', e.target.value)}
              onBlur={(e) => handleFieldBlur('email', e.target.value)}
              disabled={loading}
              autoComplete="email"
              className={fieldErrors.email ? 'border-red-500' : ''}
            />
            {fieldErrors.email && (
              <p className="text-xs text-red-500 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                {fieldErrors.email}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="reg-password">密码 *</Label>
            <Input
              id="reg-password"
              type="password"
              placeholder="5-20个字符"
              value={formData.password}
              onChange={(e) => handleFieldChange('password', e.target.value)}
              onBlur={(e) => handleFieldBlur('password', e.target.value)}
              disabled={loading}
              autoComplete="new-password"
              className={fieldErrors.password ? 'border-red-500' : ''}
            />
            {fieldErrors.password && (
              <p className="text-xs text-red-500 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                {fieldErrors.password}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="reg-confirm-password">确认密码 *</Label>
            <Input
              id="reg-confirm-password"
              type="password"
              placeholder="请再次输入密码"
              value={formData.confirmPassword}
              onChange={(e) => handleFieldChange('confirmPassword', e.target.value)}
              onBlur={(e) => handleFieldBlur('confirmPassword', e.target.value)}
              disabled={loading}
              autoComplete="new-password"
              className={fieldErrors.confirmPassword ? 'border-red-500' : ''}
            />
            {fieldErrors.confirmPassword && (
              <p className="text-xs text-red-500 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                {fieldErrors.confirmPassword}
              </p>
            )}
            {!fieldErrors.confirmPassword && formData.confirmPassword && formData.confirmPassword === formData.password && (
              <p className="text-xs text-green-600 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                密码匹配
              </p>
            )}
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            注册
          </Button>

          <div className="text-center text-sm text-gray-600">
            已有账户？{' '}
            <button
              type="button"
              onClick={handleSwitchToLogin}
              className="text-blue-600 hover:underline"
              disabled={loading}
            >
              立即登录
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
