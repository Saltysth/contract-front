import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { ReviewRuleManagement } from './ReviewRuleManagement';
import { Settings, FileText, BookOpen, Database } from 'lucide-react';

export function ConfigManagement() {
  const [activeTab, setActiveTab] = useState('review-rules');

  return (
    <div className="container mx-auto px-6 py-8 max-w-7xl">
      <div className="mb-8">
        <div className="flex items-center space-x-3 mb-2">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
            <Settings className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl text-gray-900">配置管理</h1>
            <p className="text-sm text-gray-500">管理审查规则、提示词和知识库配置</p>
          </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-6">
          <TabsTrigger value="review-rules" className="flex items-center space-x-2">
            <FileText className="h-4 w-4" />
            <span>审查规则</span>
          </TabsTrigger>
          <TabsTrigger value="prompts" className="flex items-center space-x-2">
            <BookOpen className="h-4 w-4" />
            <span>提示词规则</span>
          </TabsTrigger>
          <TabsTrigger value="knowledge" className="flex items-center space-x-2">
            <Database className="h-4 w-4" />
            <span>知识库配置</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="review-rules">
          <ReviewRuleManagement />
        </TabsContent>

        <TabsContent value="prompts">
          <Card>
            <CardHeader>
              <CardTitle>提示词规则</CardTitle>
              <CardDescription>配置AI审查提示词模板和规则</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-gray-500">
                <BookOpen className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                <p>提示词规则管理功能即将上线</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="knowledge">
          <Card>
            <CardHeader>
              <CardTitle>知识库配置</CardTitle>
              <CardDescription>管理法律法规和行业标准知识库</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-gray-500">
                <Database className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                <p>知识库配置功能即将上线</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
