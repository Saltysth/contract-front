/**
 * 任务数量变化事件管理工具
 * 用于在任务列表发生变化（新增、删除）时通知Header组件更新数量
 */

export const TASK_COUNT_CHANGED_EVENT = 'taskCountChanged';

/**
 * 触发任务数量变化事件
 */
export function notifyTaskCountChanged(): void {
  window.dispatchEvent(new CustomEvent(TASK_COUNT_CHANGED_EVENT));
}
