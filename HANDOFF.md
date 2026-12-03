# HANDOFF · BeanDesk 二次开发交接

> 给未来的自己或新会话：读完这一页就能继续，不必翻聊天记录。
> 最后更新：2026-12-04 01:55（Apple HIG v1 合入 main，0.4.0 打包）。
> 阅读顺序：本文件（现状/下一步/坑）→ `SECONDARY-DEVELOPMENT.md`（改了什么）→ `docs/decisions/`（为什么）。

## 0. 30 秒恢复

```bash
cd ~/dev/BeanDesk
git fetch --all --tags
git log --oneline -5
gh run list -R moc2216/BeanDesk --branch main --limit 3
```

| 项 | 值 |
|---|---|
| 仓库 | `~/dev/BeanDesk` |
| 远端 | `origin` = `moc2216/BeanDesk`（官方 fork，公开）；`upstream` = `SuperDaniel-cn/BeanDesk` |
| 默认分支 | `main`，与 `ui/report-refine-2026-11-28` 指向同一提交 |
| 当前提交 | 以 `git log -1 main` 为准（2026-11-29 起 `main` 与分支同步） |
| 版本 | `0.4.0`（`src-tauri/tauri.conf.json`、`web/package.json`、`src-tauri/Cargo.toml` 同步） |
| identifier | `app.beandesk.desktop`（保留，沿用本机数据目录） |
| 自动更新 | 已关闭，`plugins.updater = null`，无 endpoint / 公钥 |
| 最近全绿 CI | run `46259480897`（`ec7068a`）：web / rust / docs / windows 全 success |
| 测试基线 | Web `200 pass / 0 fail`（27 文件，552 expect）；Rust `155 passed`（本机） |
| 已发布 | `v0.4.0`（2026-12-04）：https://github.com/moc2216/BeanDesk/releases/tag/v0.4.0（macOS aarch64 dmg + Windows x64 exe）；上一版 `v0.3.0` |
| 上游历史 | `5b8c90d` 以 `-s ours` 接上 `upstream/main`：behind 0、ahead 84，文件树未变；此后 Sync fork 可正常用 |
| 旧仓库 | `moc2216/BeanDesk-standalone-2026-11-29`，已归档只读 |
| 全量备份 | `~/dev/BeanDesk-backups/BeanDesk-all-2026-11-29.bundle`（8.0 MB，`git bundle --all`） |
| Mac 安装 | `/Applications/BeanDesk.app` 0.4.0，构建于 2026-12-04，来自 `design/apple-hig-v1-2026-12-04` 合并后的 main；旧包在 `~/.Trash/BeanDesk-before-hig-v1-2026-12-04.app` |

> 注意：`/tmp` 里的旧备份已被系统清理；以 `~/dev/BeanDesk-backups/` 为准。

## 1. 现在是什么状态

**已完成并验证**

- **Apple HIG v1（0.4.0）**：图表 `figure`+`aria-label`+明细表、明细内部滚动、treemap 直接标签；窗口标题随页面；macOS 强制跟随系统外观；菜单栏「报表」`⌘1–⌘8` 与「刷新」`⌘R`；「图表」改名「总览」并接管 `/` 落地页（试算平衡表移到 `/trial-balance`）；日记账列宽可拖拽并记忆。
- **Windows**：0.4.0 首次构建因 `menu` 模块只在 macOS 编译、而 `lib.rs` 直接引用 `menu::REPORT_PATHS` 而失败；已抽出平台无关的 `src-tauri/src/reports.rs`，CI `windows` job 通过并产出安装包。Windows 没有原生菜单栏（沿用原作者设计，避免和页头冲突），`Ctrl+1…8`、`Ctrl+R` 由 webview 处理。
- **未做（有意）**：独立 macOS 设置窗口——第二个 webview 会再跑一次 `openConnection()`，可能重复启动账本服务，需先给 DesktopProvider 加只读模式，风险大于收益。

- **设计体系**：暖白画布 `#FAFAF8`、等明度数据色、报表摘要带 + 右栏、12px 圆角、树图图例；标题/KPI 使用 `--heading: #0c0f14`，正文保持 `#1d1d1f`；ADR 0007。
- **会计期间**：先选后应用、顶栏四图标、`FilterX` 清除、切换保留旧值直到新数据到达。
- **图表可读性**：分类色按 `assetClass:*` / `expense:*` 键绑定，不随期间换色；空态/失败态/真零分开。
- **金额精度**：`formatCurrency` 对 BTC/ETH 最多 8 位，USDT/USDC 2 位；单测覆盖。
- **界面密度**：舒适/紧凑，记住选择，与显示缩放独立叠加。
- **无障碍**：弹窗焦点锁、图表明细、减少动效；70%–250% 缩放全链路可用。
- **显示缩放**：Rust `UiZoom` + `set_ui_zoom`；菜单「显示 → 放大/缩小/实际大小」；快捷键 `Cmd/Ctrl + = - 0`；localStorage `beancount-ui-zoom`；设置页「显示大小」。
- **品牌**：蓝底奶白豆 + 向上账线的图标全套；macOS 托盘用黑色模板 `tray.png`（`.icon_as_template(true)`）；Windows 托盘用彩色 `tray-windows.png`。
- **「关于」页与手册**：删除原作者博客入口，改为本项目特征 + Beancount 关系 + 手册致谢；原作者与 AGPL 信息放在手册首页首个 Callout。
- **Windows x64**：Job Object 进程树、`.exe` 解析、NSIS 安装校验；移除 Windows 原生菜单栏；CI windows 作业含冻结引擎、restic、静默安装与安装目录内 `bean-check`/`restic version`。
- **账套升级保护（#78 L1）**：升级/接管前，`policies/base` 中与新版预设不同的文件先备份为 `.vN.bak`，升级结果返回 `backedUp` 路径；设置页 toast + 连接日志提示，MCP `upgrade_ledger` 响应也带 `backedUp`。提交 `5a9171b`。L2（不覆盖用户文件、写 `.preset-new`）仍待公开前完成。
- **性能**：报表页与 Settings 懒加载；ECharts 按需注册（Charts chunk 1.15 MB → 664 KB）；拼音搜索延迟加载（TrialBalance chunk 296 KB → 9.5 KB）；首屏脚本约 703 KB（原 2.29 MB）；启动日志从 navigation start 计时。
- **开源主页**：`README.md` 中文（三张合成账本截图）、`README.en.md` 英文、`README.zh-CN.md` 跳转页；已移除原作者 Release 徽章和赞助地址。
- **官方 fork**：GitHub 页面显示 `forked from SuperDaniel-cn/BeanDesk`；`main` 已指向本分支内容；tag `snapshot/design-2026-11-28` 已推送。

**没做完（按优先级见第 2 节）**

1. Windows 实机验收（托盘、单实例、焦点、控制台闪烁、文件占用、备份恢复、卸载）。
2. P0-3 财务页面六态回归测试。
3. ~~正式发布 v0.3.0~~：已于 2026-11-29 完成，见 2.3。
4. P1：PR 模板验收标准、Playwright 冒烟、上游同步演练、变更同批双语文档。
5. 清理项：41 条 lint warning（0 error）、依赖补丁未升级、安装包未签名。

## 2. 下一步（按顺序做）

### 2.1 Windows 实机验收（唯一阻塞发布的手工项）

用**最新**安装包，不要用 `~/Downloads/BeanDesk_0.3.0_x64-setup-363a04c.exe`（旧，缺启动计时修复）：

```bash
gh run download 46167548646 -R moc2216/BeanDesk -n BeanDesk-windows-x64 -D ~/Downloads/beandesk-win
```

在干净的 Windows x64 上按 `design-review/WINDOWS-PORT.md` 第 2 节走，重点确认：

| # | 检查 | 通过标准 |
|---|---|---|
| 1 | 首次安装 | SmartScreen 提示可绕过；WebView2 自动装好；普通用户可装 |
| 2 | 连接与报表 | 内置引擎连上合成账本；中英手册可开；退出后 5000 端口释放 |
| 3 | 托盘与单实例 | 关窗后托盘可唤回；重复启动只激活已有窗口；托盘「退出」彻底退出 |
| 4 | 托盘图标 | 深/浅任务栏都看得清；不再是原始 "T"；收起任务栏时不是灰豆贴灰底 |
| 5 | 外部 Fava | 断开/退出不影响已在 5001 运行的外部进程；带引号绝对路径可用 |
| 6 | 备份恢复 | Git 快照、加密备份、恢复到空目录、口令轮转、再次恢复；凭证与 `main.bean` 完整 |
| 7 | 卸载 | 程序移除；临时账套与凭证按预期保留/清理 |

把结果写回 `design-review/WINDOWS-PORT.md` 的验证表，再更新本文件第 1 节。

### 2.2 P0-3 财务页面回归（1–2 人日）

六态：加载、请求失败、真零、零收入、缺汇率、切期间保留旧值。

现状：现有 196 项测试集中在纯函数/模型层（`web/src/lib/*.test.ts`），**没有页面组件测试**，也没装 jsdom/Testing Library。推荐用 Playwright + `page.route` 拦截 Fava API 注入六态，避免为测试引入整套渲染栈；单测只补可抽出的纯函数（储蓄率、同比、空态判定）。

完成标准：六态各有断言；把修复回退时用例必须失败；KPI、警告、储蓄率与主表口径一致。

### 2.3 发布 v0.3.0（已完成，2026-11-29）

- Release：https://github.com/moc2216/BeanDesk/releases/tag/v0.3.0
- Tag：`v0.3.0` → `ec7068a`（附注标签）；`main` 后续文档提交可以领先于 tag，功能代码不变。
- 产物：
  - `BeanDesk_0.3.0_aarch64.dmg`（69,278,255 B）SHA-256 `1cc01f06feac170f10faf0a03d6b230ec0f940cc1aec5f24c249098ba37ce24b`；本机构建，ad-hoc 签名，未公证。
  - `BeanDesk_0.3.0_x64-setup.exe`（45,288,040 B）SHA-256 `c9c1328ac4cd856da7199bb74aab7dde8b4294792f83235d717146109e0d203d`；来自 CI run `46259480897` 的 artifact。
- 已下载回读校验：两个文件的 SHA-256 与上传前一致；Release 页面 HTTP 200。
- macOS 构建方式：`bunx @tauri-apps/cli build --bundles app`，再用 `hdiutil create -srcfolder <stage> -format UDZO` 打包（Tauri 自带 dmg 打包在本机曾挂起）。
- 发布说明已写明未签名绕过方式、无自动更新、AGPL 源码入口、不含 Intel Mac / Linux 构建。
- 后续发新版：升三处版本号 → 打新 tag → 同法构建/取 CI 产物 → `gh release create`。

### 2.4 P1（发布后两周）

- PR 模板：5 条验收标准，至少 2 条是状态类断言；由独立复核者按最终 SHA 复验。
- Playwright 冒烟：期间选择/清除、图表空态、失败态、焦点锁（seed localStorage）。
- 上游同步演练：临时分支记录起止 SHA、冲突与解决理由，跑 `make test` + `make docs-sync`。
- 入口变更同时改 README 与手册，避免再次漂移。

### 2.5 明确不做

- 全仓覆盖率百分比门槛；每个 PR 跑五平台完整打包；为「以后可能用上」提前抽象。

## 3. 快速启动

```bash
make install
make dev                 # 前端 dev server
make desktop             # Tauri 桌面
cd web && bun test       # 196 项
cd web && bunx tsc -p tsconfig.app.json --noEmit
make docs-sync           # 手册导出到 web/public/docs
```

构建桌面：`bunx @tauri-apps/cli build --bundles app`。
`--bundles dmg` 在无人值守环境可能挂起（挂载镜像），日常验证只用 app；确认没有残留挂载卷。

## 4. 架构地图

| 路径 | 作用 |
|---|---|
| `web/src/pages/` | 报表、图表、日记账、设置 |
| `web/src/components/` | 期间选择器、表头、图表容器、UI 原语 |
| `web/src/lib/` | 格式化、账本模型、图表主题、密度、i18n、缩放 |
| `src-tauri/` | Rust 外壳、引擎、手册窗口、备份、MCP |
| `src-tauri/src/menu.rs` | 原生菜单（macOS「显示」缩放项） |
| `src-tauri/src/process.rs` | 子进程启动：Windows Job Object、无窗口标志 |
| `engine/restic-assets.txt` | restic 各平台资产与 SHA-256（脚本与测试共用） |
| `docs/content/docs/` | 手册源文件（中英各一份） |
| `web/public/docs/` | 手册导出（生成物，git 忽略） |
| `design-review/` | 设计评审与 Windows 移植记录（非发布物） |

## 5. 关键决策

- `docs/decisions/0001-currency.md`：固定货币符号与加密精度。
- `0002-palette.md`：分类色按类别键绑定、对比度门槛。
- `0003-period.md`：先选后应用、顶栏四图标、FilterX 清除。
- `0004-density.md`：舒适/紧凑，记住选择。
- `0005-docs-licence.md`：保留原作者内容，二次开发单开章节。
- `0006-accessibility.md`：焦点锁定、图表明细、减少动效。
- `0007-report-layout.md`：报表摘要带 + 右栏。

三条硬约定：

1. 与上游是 GitHub 官方 fork 关系；不另建独立仓库。
2. 全部以 AGPL-3.0 发布；原作者 README/手册章节/版权声明保留，二次开发单开章节，`NOTICE` 写明衍生关系与修改日期。
3. 个人真实账目截图**不得**进仓库或 git 历史；README/文档截图只用合成账本。

## 6. 容易踩的坑

1. **`web/public/docs/` 是生成物**：不要手改；改 `docs/content/docs/*.mdx` 后 `make docs-sync`。
2. **期间弹窗焦点**：`DialogContent` 上不要加 `onOpenAutoFocus={preventDefault}`，会破坏焦点锁。
3. **图表色**：`CATEGORY_COLORS` 以 `assetClass:*` / `expense:*` 为键；不要按数组下标取色，否则换期间会换色。
4. **KPI 三态**：加载/失败/真零必须分开；失败时储蓄率显示 `—`，不能是 `0.0%`。
5. **金额精度**：改精度先跑 `format.test.ts`。
6. **顶栏**：四个纯图标固定；`FilterX` 只在有筛选时出现在日历左侧。
7. **引擎**：桌面端 Fava 在 `:5000`；引擎没起时图表页显示「需要账本引擎」，这是预期。
8. **新增 Tauri 命令**：必须同时写 `src-tauri/build.rs` 的 `commands` 列表和 `capabilities/default.json` 的 `allow-*`，否则 invoke 静默失败（菜单能改百分比、界面不动）。
9. **托盘图标**：macOS 必须 template（黑色单色），Windows 不能用 template（要用彩色 `tray-windows.png`），否则灰底灰豆看不清。
10. **Windows 原生菜单**：已整体移除（File/Edit/View/Window/Help 突兀且未本地化）；缩放快捷键由前端处理。macOS 保留原生「显示」子菜单。
11. **dmg 打包**：无 Finder 会话时可能挂起，用 `--bundles app`；确认没有残留挂载卷。
12. **`main` 曾被强制更新**：旧克隆要 `git fetch && git reset --hard origin/main`，不要直接 merge 旧 `main`。
13. **fork 的 PR 目标**：在 fork 内开 PR 默认目标是自己的 `main`；要贡献上游需手动把 base 切到 `SuperDaniel-cn/BeanDesk`。
14. **Codex CLI**：本机需 0.172+ 才有 gpt-6.2 元数据；旧版会 warning 并退化。
15. **一个 tag 只留一条 Release**：2026-12-04 删掉了一个同 tag（`v0.3.0`）的草稿——9 个附件、702 MB、零下载，但一旦误点 Publish 就会和正式版撞成「一个 tag 两个入口」。打包失败就地重来，发布后要改就编辑原发布（换附件/改说明），不要再建同 tag 的第二条。
16. **平台条件编译**：`src-tauri/src/menu.rs` 只在 `cfg(all(desktop, not(target_os = "windows")))` 下编译。任何被两边共用的常量（如报表路径）必须放平台无关模块（`src-tauri/src/reports.rs`），否则 Windows job 报 `E0433: cannot find module menu`——macOS 本地完全看不出来。改完 Rust 别只看 `cargo check`，等 CI 的 `windows` job 绿了再发版。

## 7. 验证方法（可复用）

- 失败态：`FAVA_URL=http://127.0.0.1:5999` 起 dev server，看 KPI 是否全 `—`。
- 空期间：seed `beancount_time_filter=2019-Q1`，看真零与「本期没有资产/支出数据」。
- 未折算：`/tmp` 建 CNY+USD 无报价账本，`fava -p 15000`，`FAVA_URL` 指向它。
- 键盘焦点：Edge `--remote-debugging-port` + CDP `Input.dispatchKeyEvent`，断言 `activeElement.closest('[data-slot=dialog-content]')`。
- 截图：`--headless=old --force-device-scale-factor=2`。
- 缩放边界：连点到 250% / 70%，检查无横向溢出、导航折叠为汉堡菜单、刷新后保持。
- 启动耗时：控制台或 `BeanDesk.log` 的 `[startup] bundle/shell/handbook`。

## 8. 文档地图

| 想知道 | 看 |
|---|---|
| 改了什么、许可与衍生关系 | `SECONDARY-DEVELOPMENT.md`、`NOTICE` |
| 为什么这样设计 | `docs/decisions/0001–0007` |
| Windows 移植细节与验收步骤 | `design-review/WINDOWS-PORT.md` |
| 优化优先级与验收口径 | `DEVELOPMENT-OPTIMIZATION-PLAN.md` |
| 发布前检查 | `PRE-RELEASE-CHECKLIST.md` |
| 用户手册 | `docs/content/docs/`（源）、`web/public/docs/`（生成） |
| 主页与截图 | `README.md`、`README.en.md`、`docs/images/readme/` |

## 9. 需要用户拍板 / 输入

- **Windows 实机结果**：用户在两台机器上体验，托盘图标、菜单栏、单实例、文件占用提示是否已符合预期。
- **签名/公证**：v0.3.0 未签名已发布；是否购买 Apple Developer（99 美元/年）为后续版本做签名与公证。
- **分支保留**：`ui/report-refine-2026-11-28` 与 `main` 内容相同；确认后可删除远端分支，只留 `main`。

## 10. 变更时间线（近期）

| 提交 | 内容 |
|---|---|
| `2643f78` | 标题/KPI 改为近黑 `#0c0f14`，正文保持 `#1d1d1f` |
| `5a9171b` | 账套升级前备份改动过的 `policies/base`（#78 L1） |
| `09d5cfb` | 交接文档记录官方 fork |
| `3ba5d8a` | 交接文档改为可独立恢复（状态表、下一步、坑、文档地图） |
| `fe4a45e` | 重写 fork 主页 + 三张合成账本截图 |
| `9a319f6` | 记录 Mac 安装与启动耗时 |
| `d214b76` | 记录 2026-11-29 暂停点 |
| `363a04c` | 拼音搜索延迟加载 |
| `46d045f` | 启动计时改为从 navigation start |
| `a99817c` | ECharts 按需注册 + 启动日志 |
| `f33a480` | 报表页与 Settings 懒加载 |
| `60f5ef9` | 豆图标、模板托盘、Beancount 关于页 |

## 11. 新会话开场提示词（可复制）

```text
项目在 ~/dev/BeanDesk。先读 HANDOFF.md，再读 SECONDARY-DEVELOPMENT.md；
需要设计理由时读 docs/decisions/。当前分支 main（= ui/report-refine-2026-11-28），
远端 origin 是 moc2216/BeanDesk（SuperDaniel-cn/BeanDesk 的官方 fork）。
改代码前先跑 git status 和 bun test；改文档后跑 make docs-sync。
个人真实账目截图不得进仓库。
```

---

## 12. 方向与上游策略（2026-11-29 确认）

- **目标**：先自用，后续再考虑作为公开产品；当前不急于商业化。
- **上游同步**：取决于上游质量。只取有价值的 bug 修复、安全修复、引擎改进和好思路；不盲目合并与现有设计冲突的改动。上游长期停更时，本 fork 按独立产品维护。
- **主线优先级待定**：AI 自动记账 / 报表分析 / 合规政策包三条线，等实际使用一段时间后按真实痛点再定；在此之前不押注大功能。
- **公开产品门槛**（未满足前不对外承诺）：
  1. 完成 #78 的 L2（当前 L1 已备份并提示，仍会覆盖），并完成一次真实备份恢复演练；
  2. macOS 签名/公证与 Windows 代码签名（或发布说明明确绕过方式）；
  3. 非技术用户能从安装走到第一张报表，不依赖命令行；
  4. 隐私、许可、支持范围的说明齐全。
- **使用期优先**：数据安全、备份恢复、E2E 冒烟、同步演练；暂缓大改。
- **同步操作**：`git fetch upstream` → 建 `sync/upstream-YYYY-MM` 分支 → merge 或 cherry-pick → `make test` + 冒烟 → 合入 `main` → 需要时发新 tag。不要直接点 GitHub “Sync fork” 跳过测试。

**维护规则**：每个阶段结束（合并、发布、重大修复）更新本文件并提交；聊天记录不算交接。
