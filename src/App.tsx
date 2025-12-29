import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import { Toaster } from './components/ui/sonner';
import { Header } from './components/Header';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { AuthEventListener } from './components/AuthEventListener';
import { routes } from './routes';
import { APP_CONFIG } from './config';

// 加载中组件
function LoadingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-gray-600">加载中...</p>
      </div>
    </div>
  );
}

// 路由守卫包装器
function ProtectedRoute({ children, requireAuth }: { children: React.ReactNode; requireAuth?: boolean }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingFallback />;
  }

  if (requireAuth && !isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}

// 应用内容组件（需要在 AuthProvider 内部）
function AppContent() {
  const location = useLocation();
  const { isAuthenticated, loading } = useAuth();
  
  // 判断是否是登录/注册页面
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  // 在非登录页面检查登录状态并提示
  React.useEffect(() => {
    if (!loading && !isAuthPage && !isAuthenticated) {
      // 延迟显示提示，避免在页面加载时立即显示
      const timer = setTimeout(() => {
        const { toast } = require('./components/ui/sonner');
        toast.info('未登陆用户只开放部分功能', {
          duration: 5000,
          position: 'top-right',
        });
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [isAuthenticated, loading, isAuthPage]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 非登录/注册页面显示 Header */}
      {!isAuthPage && <Header />}
      
      <main>
        <Suspense fallback={<LoadingFallback />}>
          <Routes>
            {/* 动态生成路由 */}
            {routes.map((route) => (
              <Route
                key={route.path}
                path={route.path}
                element={
                  route.meta?.requireAuth ? (
                    <ProtectedRoute requireAuth>
                      {route.element}
                    </ProtectedRoute>
                  ) : (
                    route.element
                  )
                }
              />
            ))}
            {/* 404重定向 */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>
      
      <Toaster
        position={APP_CONFIG.TOAST.POSITION}
        duration={APP_CONFIG.TOAST.DURATION}
        closeButton
      />
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <AuthEventListener />
        <AppContent />
      </AuthProvider>
    </Router>
  );
}