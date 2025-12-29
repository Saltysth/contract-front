/**
 * 登录页面组件
 *
 * 功能：
 * - 用户名/密码登录
 * - 验证码验证
 * - 记住密码
 * - 游客模式登录
 * - 跳转注册
 * - 登录后重定向
 */

import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Checkbox } from '../components/ui/checkbox';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { toast } from 'sonner';
import { LogIn, UserPlus, Users, RefreshCw } from 'lucide-react';
import * as authApi from '../services/auth';
import { saveLoginInfo, getLoginInfo, clearLoginInfo } from '../utils/cookie';

interface CaptchaData {
  captchaEnabled: boolean;
  img?: string;
  uuid?: string;
}

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, guestLogin, isAuthenticated } = useAuth();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [captchaCode, setCaptchaCode] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [captchaLoading, setCaptchaLoading] = useState(false);

  // 验证码相关状态
  const [captchaEnabled, setCaptchaEnabled] = useState(false);
  const [captchaImg, setCaptchaImg] = useState('');
  const [captchaUuid, setCaptchaUuid] = useState('');

  // 获取重定向路径
  const from = (location.state as any)?.from?.pathname || '/';

  // 如果已登录，直接重定向
  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  // 组件加载时获取验证码和读取记住的密码
  useEffect(() => {
    fetchCaptcha();

    // 读取记住的登录信息
    const savedInfo = getLoginInfo();
    if (savedInfo.rememberMe) {
      setUsername(savedInfo.username);
      setPassword(savedInfo.password);
      setRememberMe(true);
    }
  }, []);

  // 获取验证码
  const fetchCaptcha = async () => {
    setCaptchaLoading(true);
    try {
      const data: CaptchaData = await authApi.getCaptcha();
      setCaptchaEnabled(data.captchaEnabled);

      // 如果返回了验证码图片，则显示
      if (data.img) {
        setCaptchaImg(`data:image/gif;base64,${data.img}`);
        setCaptchaUuid(data.uuid || '');
      } else {
        setCaptchaImg('');
        setCaptchaUuid('');
      }
      setCaptchaCode('');
    } catch (error) {
      console.error('获取验证码失败:', error);
      // 验证码获取失败时清空验证码信息
      setCaptchaImg('');
      setCaptchaUuid('');
      setCaptchaCode('');
    } finally {
      setCaptchaLoading(false);
    }
  };

  // 处理登录
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!username.trim()) {
      toast.error('请输入用户名');
      return;
    }

    if (!password.trim()) {
      toast.error('请输入密码');
      return;
    }

    // 如果验证码已启用，验证验证码必填
    if (captchaEnabled && !captchaCode.trim()) {
      toast.error('请输入验证码');
      return;
    }

    setLoading(true);
    try {
      // 调用登录API（传递验证码参数）
      await login(username, password, captchaCode, captchaUuid);

      // 登录成功，处理记住密码
      saveLoginInfo(username, password, rememberMe);

      toast.success('登录成功');
      navigate(from, { replace: true });
    } catch (err: any) {
      console.error('登录失败:', err);

      // 登录失败，如果勾选了记住密码则清除
      if (rememberMe) {
        clearLoginInfo();
      }

      // 刷新验证码
      fetchCaptcha();

      toast.error(err.message || '登录失败，请检查用户名和密码');
    } finally {
      setLoading(false);
    }
  };

  // 处理游客登录
  const handleGuestLogin = async () => {
    setLoading(true);
    try {
      await guestLogin();
      toast.success('游客登录成功');
      navigate(from, { replace: true });
    } catch (err: any) {
      console.error('游客登录失败:', err);
      toast.error(err.message || '游客登录失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="space-y-3 text-center">
          <div className="flex justify-center">
            <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center">
              <LogIn className="w-8 h-8 text-white" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold">欢迎回来</CardTitle>
          <CardDescription>
            登录您的账户以继续使用合同审查平台
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">用户名</Label>
              <Input
                id="username"
                type="text"
                placeholder="请输入用户名"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={loading}
                autoComplete="username"
                className="h-11"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">密码</Label>
              <Input
                id="password"
                type="password"
                placeholder="请输入密码"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                autoComplete="current-password"
                className="h-11"
              />
            </div>

            {/* 验证码输入框 - 始终显示 */}
            <div className="space-y-2">
              <Label htmlFor="captcha">验证码</Label>
              <div className="flex gap-2 items-center">
                <Input
                  id="captcha"
                  type="text"
                  placeholder="请输入验证码"
                  value={captchaCode}
                  onChange={(e) => setCaptchaCode(e.target.value)}
                  disabled={loading}
                  autoComplete="off"
                  maxLength={4}
                  className="h-9 w-24"
                />
                <div
                  className="h-9 w-24 border border-input rounded-md flex items-center justify-center bg-muted cursor-pointer relative overflow-hidden flex-shrink-0"
                  onClick={!captchaLoading ? fetchCaptcha : undefined}
                  title="点击刷新验证码"
                >
                  {captchaLoading ? (
                    <RefreshCw className="w-4 h-4 animate-spin text-muted-foreground" />
                  ) : captchaImg ? (
                    <img
                      src={captchaImg}
                      alt="验证码"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-xs text-muted-foreground">...</span>
                  )}
                </div>
                <RefreshCw
                  className="w-4 h-4 text-muted-foreground cursor-pointer hover:text-foreground"
                  onClick={!captchaLoading ? fetchCaptcha : undefined}
                  title="刷新验证码"
                />
              </div>
            </div>

            {/* 记住密码 */}
            <div className="flex items-center space-x-2">
              <Checkbox
                id="remember"
                checked={rememberMe}
                onCheckedChange={(checked) => setRememberMe(checked === true)}
                disabled={loading}
              />
              <Label
                htmlFor="remember"
                className="text-sm font-normal cursor-pointer select-none"
              >
                记住密码
              </Label>
            </div>

            <Button
              type="submit"
              className="w-full h-11"
              disabled={loading}
            >
              {loading ? '登录中...' : '登录'}
            </Button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-muted-foreground">或</span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            className="w-full h-11"
            onClick={handleGuestLogin}
            disabled={loading}
          >
            <Users className="w-4 h-4 mr-2" />
            游客模式体验
          </Button>

          <div className="text-center text-sm text-muted-foreground">
            还没有账户？{' '}
            <Link
              to="/register"
              className="text-blue-600 hover:text-blue-700 font-medium hover:underline"
            >
              立即注册
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
