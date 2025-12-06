import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { ClauseDTO } from '../services/api';
import { Badge } from './ui/badge';

interface ClauseEditDialogProps {
  clause: ClauseDTO | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (clause: ClauseDTO) => void;
}

export function ClauseEditDialog({ clause, isOpen, onClose, onSave }: ClauseEditDialogProps) {
  const [editedClause, setEditedClause] = useState<ClauseDTO | null>(null);

  useEffect(() => {
    if (clause) {
      setEditedClause({ ...clause });
    }
  }, [clause]);

  const handleSave = () => {
    if (editedClause) {
      onSave(editedClause);
    }
  };

  if (!editedClause) return null;

  const getRiskLevelBadge = (level: string) => {
    const colors: {[key: string]: string} = {
      'HIGH': 'bg-red-100 text-red-800',
      'MEDIUM': 'bg-yellow-100 text-yellow-800',
      'LOW': 'bg-green-100 text-green-800'
    };
    return colors[level] || 'bg-gray-100 text-gray-800';
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>编辑条款</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="clauseTitle">条款标题</Label>
              <Input
                id="clauseTitle"
                value={editedClause.clauseTitle}
                onChange={(e) => setEditedClause({ ...editedClause, clauseTitle: e.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="clauseType">条款类型</Label>
              <Input
                id="clauseType"
                value={editedClause.clauseTypeDescription}
                disabled
                className="mt-1 bg-gray-50"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="clauseContent">条款内容</Label>
            <Textarea
              id="clauseContent"
              value={editedClause.clauseContent}
              onChange={(e) => setEditedClause({ ...editedClause, clauseContent: e.target.value })}
              className="mt-1 min-h-[200px]"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label>风险等级</Label>
              <div className="mt-2">
                <Badge className={getRiskLevelBadge(editedClause.riskLevel)}>
                  {editedClause.riskLevelDescription}
                </Badge>
              </div>
            </div>
            <div>
              <Label>置信度</Label>
              <div className="mt-2">
                <span className="text-sm">{(editedClause.confidenceScore * 100).toFixed(1)}%</span>
              </div>
            </div>
            <div>
              <Label>位置信息</Label>
              <div className="mt-2">
                <span className="text-sm text-gray-600">{editedClause.clausePosition}</span>
              </div>
            </div>
          </div>

          <div className="text-xs text-gray-500">
            <div>创建时间: {new Date(editedClause.createdTime).toLocaleString()}</div>
            <div>条款ID: {editedClause.id}</div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            取消
          </Button>
          <Button onClick={handleSave}>
            保存
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
