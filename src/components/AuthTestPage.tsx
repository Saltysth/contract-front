/**
 * 认证测试页面
 *
 * 用于测试JWT + Refresh Token机制
 */

import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import http from '../utils/http';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';
import { TokenStatus } from './TokenStatus';
import { Loader2, RefreshCw, CheckCircle, AlertCircle } from 'lucide-react';

export const AuthTestPage: React.FC = () => {
  const { user, isAuthenticated, tokenRemainingTime, login, logout, refreshToken } = useAuth();
  const [loading, setLoading] = useState(false);
  const [testResult, setTestResult] = useState<any>(null);
  const [error, setError] = useState<string>('');

  const [loginForm, setLoginForm] = useState({
    username: '',
    password: '',
  });

  const handleLogin = async () => {
    if (!loginForm.username || !loginForm.password) {
      setError('请输入用户名和密码');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await login(loginForm.username, loginForm.password);
      setTestResult({ message: '登录成功' });
    } catch (err: any) {
      setError(err.message || '登录失败');
    } finally {
      setLoading(false);
    }
  };

  const handleTestApi = async () => {
    setLoading(true);
    setError('');
    setTestResult(null);

    try {
      // 测试需要认证的API
      const result = await http.get('/auth/me');
      setTestResult({
        success: true,
        data: result,
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      setError(err.message || 'API调用失败');
      setTestResult({
        success: false,
        error: err.message,
        timestamp: new Date().toISOString(),
      });
    } finally {
      setLoading(false);
    }
  };

  const handleManualRefresh = async () => {
    setLoading(true);
    setError('');
    try {
      await refreshToken();
      setTestResult({ message: 'Token刷新成功' });
    } catch (err: any) {
      setError(err.message || 'Token刷新失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <h1 className="text-2xl font-bold mb-6">认证测试页面</h1>

      {/* Token状态 */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            认证状态
            <TokenStatus />
          </CardTitle>
          <CardDescription>
            当前用户的认证和Token状态信息
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              {isAuthenticated ? (
                <>
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span className="text-green-600">已登录</span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-5 h-5 text-red-600" />
                  <span className="text-red-600">未登录</span>
                </>
              )}
            </div>

            {user && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <h3 className="font-semibold mb-2">用户信息：</h3>
                <pre className="text-sm text-gray-600 overflow-auto">
                  {JSON.stringify(user, null, 2)}
                </pre>
              </div>
            )}

            {isAuthenticated && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <h3 className="font-semibold mb-2">Token信息：</h3>
                <p>剩余时间: {tokenRemainingTime} 秒</p>
                <p>状态: {tokenRemainingTime <= 60 ? '即将过期' : tokenRemainingTime <= 300 ? '需要关注' : '正常'}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 登录表单 */}
      {!isAuthenticated && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>用户登录</CardTitle>
            <CardDescription>
              测试登录功能和Token获取
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">用户名</label>
                <Input
                  value={loginForm.username}
                  onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                  placeholder="请输入用户名"
                  disabled={loading}
                />
              </div>
              <div>
                <label className="text-sm font-medium">密码</label>
                <Input
                  type="password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  placeholder="请输入密码"
                  disabled={loading}
                />
              </div>
              <Button onClick={handleLogin} disabled={loading} className="w-full">
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                登录
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* API测试 */}
      {isAuthenticated && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>API测试</CardTitle>
            <CardDescription>
              测试需要认证的API调用和自动Token刷新
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex gap-2">
                <Button onClick={handleTestApi} disabled={loading}>
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  测试认证API
                </Button>
                <Button onClick={handleManualRefresh} disabled={loading} variant="outline">
                  <RefreshCw className="mr-2 h-4 w-4" />
                  手动刷新Token
                </Button>
                <Button onClick={logout} disabled={loading} variant="destructive">
                  登出
                </Button>
              </div>

              {testResult && (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-semibold mb-2">测试结果：</h3>
                  <pre className="text-sm overflow-auto">
                    {JSON.stringify(testResult, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* 错误信息 */}
      {error && (
        <Alert variant="destructive" className="mt-4">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* 使用说明 */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>JWT + Refresh Token 机制说明</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm text-gray-600">
            <p>1. <strong>登录</strong>：获取Access Token (JWT) 和 Refresh Token</p>
            <p>2. <strong>日常访问</strong>：使用Access Token进行API认证</p>
            <p>3. <strong>自动刷新</strong>：当Access Token即将过期时（5分钟内），自动使用Refresh Token获取新的Access Token</p>
            <p>4. <strong>401处理</strong>：当API返回401时，自动尝试刷新Token并重试请求</p>
            <p>5. <strong>并发控制</strong>：多个并发请求共享同一个刷新过程，避免重复刷新</p>
            <p>6. <strong>失败处理</strong>：Refresh Token失效时，自动登出并跳转到登录页</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};