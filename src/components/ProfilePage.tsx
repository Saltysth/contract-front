/**
 * 个人中心页面
 * 
 * 功能：
 * - 查看/编辑个人信息（昵称、邮箱、手机号）
 * - 修改密码
 * - 头像上传（Mock）
 * - 账户信息展示
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { validateEmail, validatePassword } from '../utils/crypto';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Alert, AlertDescription } from './ui/alert';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import {
  User,
  Mail,
  Phone,
  Calendar,
  Shield,
  Camera,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Lock,
  Save,
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

export function ProfilePage() {
  const navigate = useNavigate();
  const { user, isGuest, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState('info');

  // 页面加载时显示"即将上线"提示并跳转回首页
  useEffect(() => {
    toast.info('个人中心即将上线，敬请期待');
    navigate('/');
  }, [navigate]);

  // 个人信息编辑
  const [infoLoading, setInfoLoading] = useState(false);
  const [infoForm, setInfoForm] = useState({
    nickname: user?.nickname || user?.username || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });
  const [infoErrors, setInfoErrors] = useState({
    email: '',
    phone: '',
  });

  // 修改密码
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordErrors, setPasswordErrors] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // 处理个人信息保存
  const handleInfoSave = async () => {
    setInfoLoading(true);
    
    // 验证邮箱
    if (infoForm.email) {
      const emailValidation = validateEmail(infoForm.email);
      if (!emailValidation.valid) {
        setInfoErrors({ ...infoErrors, email: emailValidation.message || '' });
        setInfoLoading(false);
        return;
      }
    }

    try {
      // Mock API调用
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // 更新本地状态
      updateUser({
        nickname: infoForm.nickname,
        email: infoForm.email,
        phone: infoForm.phone,
      });
      
      toast.success('个人信息已更新');
    } catch (error) {
      toast.error('更新失败，请稍后重试');
    } finally {
      setInfoLoading(false);
    }
  };

  // 处理密码修改
  const handlePasswordChange = async () => {
    setPasswordLoading(true);
    setPasswordErrors({ oldPassword: '', newPassword: '', confirmPassword: '' });

    // 验证旧密码
    if (!passwordForm.oldPassword) {
      setPasswordErrors(prev => ({ ...prev, oldPassword: '请输入当前密码' }));
      setPasswordLoading(false);
      return;
    }

    // 验证新密码
    const newPasswordValidation = validatePassword(passwordForm.newPassword);
    if (!newPasswordValidation.valid) {
      setPasswordErrors(prev => ({ ...prev, newPassword: newPasswordValidation.message || '' }));
      setPasswordLoading(false);
      return;
    }

    // 验证确认密码
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordErrors(prev => ({ ...prev, confirmPassword: '两次密码输入不一致' }));
      setPasswordLoading(false);
      return;
    }

    try {
      // Mock API调用
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast.success('密码修改成功');
      setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      toast.error('密码修改失败，请检查当前密码是否正确');
    } finally {
      setPasswordLoading(false);
    }
  };

  // 处理头像上传（Mock）
  const handleAvatarUpload = () => {
    toast.info('头像上传功能开发中...');
  };

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>请先登录</AlertDescription>
        </Alert>
      </div>
    );
  }

  const displayName = user.nickname || user.username;
  const initials = displayName.slice(0, 2).toUpperCase();

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* 头部信息卡片 */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex items-start gap-6">
            {/* 头像 */}
            <div className="relative">
              <Avatar className="w-24 h-24">
                <AvatarImage src={user.avatar} alt={displayName} />
                <AvatarFallback className="bg-blue-100 text-blue-600 text-2xl">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <Button
                size="sm"
                variant="secondary"
                className="absolute bottom-0 right-0 rounded-full w-8 h-8 p-0"
                onClick={handleAvatarUpload}
              >
                <Camera className="w-4 h-4" />
              </Button>
            </div>

            {/* 用户信息 */}
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h2 className="text-2xl font-bold">{displayName}</h2>
                {isGuest && (
                  <Badge variant="secondary">游客</Badge>
                )}
              </div>
              
              <div className="space-y-1 text-sm text-gray-600">
                {user.email && (
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    <span>{user.email}</span>
                  </div>
                )}
                {user.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4" />
                    <span>{user.phone}</span>
                  </div>
                )}
                {user.createdAt && (
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>注册于 {new Date(user.createdAt).toLocaleDateString('zh-CN')}</span>
                  </div>
                )}
                {user.role && (
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4" />
                    <span>角色: {user.role}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 功能标签页 */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="info">个人信息</TabsTrigger>
          <TabsTrigger value="security">安全设置</TabsTrigger>
        </TabsList>

        {/* 个人信息标签 */}
        <TabsContent value="info">
          <Card>
            <CardHeader>
              <CardTitle>个人信息</CardTitle>
              <CardDescription>
                更新您的个人资料信息
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nickname">昵称</Label>
                <Input
                  id="nickname"
                  value={infoForm.nickname}
                  onChange={(e) => setInfoForm({ ...infoForm, nickname: e.target.value })}
                  placeholder="请输入昵称"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">邮箱</Label>
                <Input
                  id="email"
                  type="email"
                  value={infoForm.email}
                  onChange={(e) => {
                    setInfoForm({ ...infoForm, email: e.target.value });
                    setInfoErrors({ ...infoErrors, email: '' });
                  }}
                  placeholder="请输入邮箱"
                  className={infoErrors.email ? 'border-red-500' : ''}
                />
                {infoErrors.email && (
                  <p className="text-xs text-red-500 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {infoErrors.email}
                  </p>
                )}
                <p className="text-xs text-gray-500">
                  邮箱验证功能开发中，暂时无需验证
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">手机号</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={infoForm.phone}
                  onChange={(e) => setInfoForm({ ...infoForm, phone: e.target.value })}
                  placeholder="请输入手机号"
                />
                <p className="text-xs text-gray-500">
                  手机号验证功能开发中，暂时无需验证
                </p>
              </div>

              <Separator />

              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setInfoForm({
                      nickname: user?.nickname || user?.username || '',
                      email: user?.email || '',
                      phone: user?.phone || '',
                    });
                    setInfoErrors({ email: '', phone: '' });
                  }}
                >
                  重置
                </Button>
                <Button onClick={handleInfoSave} disabled={infoLoading}>
                  {infoLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {!infoLoading && <Save className="mr-2 h-4 w-4" />}
                  保存更改
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 安全设置标签 */}
        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle>修改密码</CardTitle>
              <CardDescription>
                定期修改密码可以提高账户安全性
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {isGuest && (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    游客账户无法修改密码，请注册正式账户
                  </AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="old-password">当前密码</Label>
                <Input
                  id="old-password"
                  type="password"
                  value={passwordForm.oldPassword}
                  onChange={(e) => {
                    setPasswordForm({ ...passwordForm, oldPassword: e.target.value });
                    setPasswordErrors({ ...passwordErrors, oldPassword: '' });
                  }}
                  placeholder="请输入当前密码"
                  disabled={isGuest}
                  className={passwordErrors.oldPassword ? 'border-red-500' : ''}
                />
                {passwordErrors.oldPassword && (
                  <p className="text-xs text-red-500 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {passwordErrors.oldPassword}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="new-password">新密码</Label>
                <Input
                  id="new-password"
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={(e) => {
                    setPasswordForm({ ...passwordForm, newPassword: e.target.value });
                    setPasswordErrors({ ...passwordErrors, newPassword: '' });
                  }}
                  placeholder="5-20个字符"
                  disabled={isGuest}
                  className={passwordErrors.newPassword ? 'border-red-500' : ''}
                />
                {passwordErrors.newPassword && (
                  <p className="text-xs text-red-500 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {passwordErrors.newPassword}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirm-password">确认新密码</Label>
                <Input
                  id="confirm-password"
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) => {
                    setPasswordForm({ ...passwordForm, confirmPassword: e.target.value });
                    setPasswordErrors({ ...passwordErrors, confirmPassword: '' });
                  }}
                  placeholder="请再次输入新密码"
                  disabled={isGuest}
                  className={passwordErrors.confirmPassword ? 'border-red-500' : ''}
                />
                {passwordErrors.confirmPassword && (
                  <p className="text-xs text-red-500 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {passwordErrors.confirmPassword}
                  </p>
                )}
                {!passwordErrors.confirmPassword && 
                  passwordForm.confirmPassword && 
                  passwordForm.confirmPassword === passwordForm.newPassword && (
                  <p className="text-xs text-green-600 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    密码匹配
                  </p>
                )}
              </div>

              <Separator />

              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
                    setPasswordErrors({ oldPassword: '', newPassword: '', confirmPassword: '' });
                  }}
                  disabled={isGuest}
                >
                  重置
                </Button>
                <Button 
                  onClick={handlePasswordChange} 
                  disabled={passwordLoading || isGuest}
                >
                  {passwordLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {!passwordLoading && <Lock className="mr-2 h-4 w-4" />}
                  修改密码
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
