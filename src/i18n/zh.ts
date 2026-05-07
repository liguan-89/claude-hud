import type { Messages } from "./types.js";

export const zh: Messages = {
  // Labels
  "label.context": "上下文",
  "label.usage": "用量",
  "label.weekly": "本周",
  "label.approxRam": "内存",
  "label.promptCache": "缓存",
  "label.rules": "规则",
  "label.hooks": "钩子",
  "label.estimatedCost": "费用估算",
  "label.cost": "费用",
  "label.tokens": "令牌",

  // Labels (extended)
  "label.mcps": "MCP",
  "label.claudeMd": "CLAUDE.md",
  "label.outputStyle": "风格",
  "label.ccVersion": "CC v",
  "label.addedDirs": "附加目录",
  "label.balance": "余额",

  // Status
  "status.limitReached": "已达上限",
  "status.allTodosComplete": "全部完成",
  "status.expired": "已过期",
  "status.limit": "限制",

  // Format
  "format.resets": "重置于",
  "format.resetsIn": "重置剩余",
  "format.at": "",
  "format.in": "输入",
  "format.cache": "缓存",
  "format.out": "输出",
  "format.tok": "令牌",
  "format.tokPerSec": "tok/s",
  "format.more": "+{n} 更多",

  // Init
  "init.initializing": "[claude-hud] 正在初始化...",
  "init.macosNote":
    "[claude-hud] 注意：在 macOS 上，您可能需要重启 Claude Code 才能显示 HUD。",
};

export const toolNames: Record<string, string> = {
  // 工具名
  "Read": "读取",
  "Write": "写入",
  "Edit": "编辑",
  "Bash": "命令",
  "Grep": "搜索",
  "Glob": "查找",
  "WebFetch": "抓取",
  "WebSearch": "搜索",
  "Task": "任务",
  "TaskCreate": "创建任务",
  "TaskUpdate": "更新任务",
  "Agent": "子代理",
  "AskUserQuestion": "询问",
  "SendMessage": "发消息",
  "Skill": "技能",
  "NotebookEdit": "笔记本",
  "TodoWrite": "待办",
  "ExitPlanMode": "退出计划",
  "EnterPlanMode": "进入计划",
  // 子代理类型
  "Explore": "探索",
  "Plan": "规划",
  "general-purpose": "通用",
  "claude-code-guide": "使用指南",
  "statusline-setup": "状态行",
};
