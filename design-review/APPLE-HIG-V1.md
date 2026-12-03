# Apple HIG review v1（测试分支）

日期：2026-12-04
分支：`design/apple-hig-v1-2026-12-04`
基线：`main`（v0.3.0）
审查来源：`dickwu/apple-design-skill`（commit `ab027f0`）的只读审查报告

## 本版已做

| 审计项 | 处理 |
|---|---|
| 图表不可访问（Critical） | `Chart` 统一包 `figure` + `role="img"` + `aria-label`；净值、月度收支、储蓄率、支出构成、收入/支出/结余补 `<details>` 数据表；资产配置/支出结构保留原有明细；投资组合补标签 |
| 图表动效 | `useChart` 读取 `prefers-reduced-motion`，关闭 ECharts 动画并监听变化 |
| 图表字号 | 轴/图例/饼图标签从 10px 提升到 11–12px |
| 负数对比度 | 浅色 `--destructive` 从 `#d92d20` 改为 `#b42318` |
| 窗口标题 | 跟随当前报表（试算平衡表/资产负债表/图表/设置等），不再只用 App 名 |
| macOS 设置入口 | 原生 App 菜单增加“设置…”（`Cmd+,`），前端监听后进入设置；Windows 用 `Ctrl+,` |
| macOS 外观 | macOS 强制跟随系统外观，设置页隐藏 App 内主题开关；Windows 保留 |
| 图表颜色单靠颜色 | 通过数据表提供等价文字信息；treemap 增加直接类别标签（大块可见） |
| 明细体验 | 统一为同一个 `ChartDetails` 表格；明细区 `max-h-64` 内部滚动，不再把页面拉长；图表本身不再空聚焦，焦点交给“查看明细”摘要 |
| 菜单栏业务命令 | 新增“报表”菜单（试算平衡表 `⌘1` … BQL 查询 `⌘8`），显示菜单增加“刷新” `⌘R`；Windows 无原生菜单，快捷键由 webview 处理 |
| 页面命名与顺序 | “图表”改为“总览”（英文 Overview）；总览提到导航第一位并接管 "/" 落地页，试算平衡表移到 "/trial-balance"。启动等待改为总览首屏数据 |

## 本版未做（下一轮）

- 独立 macOS 设置窗口（当前仍是主窗口内路由 + 菜单快捷键）
- 菜单栏继续补齐导出/展开折叠等命令
- 表格列宽拖拽已先做日记账（其余报表是科目树，语义顺序有意义，不提供排序）
- 底部状态栏 / 键盘全表导航未做
- 顶栏 Web 导航改为 macOS sidebar/toolbar（涉及整体布局，先不做）

## 验证

- `bun test`：196 passed / 0 failed
- `cargo test --locked`：155 passed / 0 failed
- `bun run build`：通过
- `bun run lint`：41 warnings / 0 errors（基线）

## 试用

```bash
git switch design/apple-hig-v1-2026-12-04
cd web && bun run dev
```

桌面版：`bunx @tauri-apps/cli build --bundles app`。
本分支不合并 `main`，不改动现有安装包。
