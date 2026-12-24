# 提示词优化器 · DSH 插件

把 [linshenkx/prompt-optimizer](https://github.com/linshenkx/prompt-optimizer) v2.19.2 的**完整工作区**接进 DeepSeek Harness（DSH）。

左侧栏多出一个「提示词优化」入口。点开后是 DSH 原生面板，自动启动随插件附带的本地 Prompt Optimizer 工作区；点「在 DSH 中打开」，完整应用会出现在 DSH 右侧的内置浏览器里，和当前对话并排使用。

> 社区本地插件，不是 DeepSeek 官方或 Prompt Optimizer 官方发布。

![提示词优化器面板](verification/panel-light.png)

![完整工作区在 DSH 内置浏览器中打开](verification/workspace-in-dsh.png)

## 功能

- **完整工作区，不是简化复刻**：随插件附带上游 v2.19.2 的 Web 构建（`web-dist/`，未改动），包含用户提示词、系统提示词、上下文、图像、视频、竞技场、优化模板、变量管理、收藏夹、历史记录、模型连接和数据管理。
- **一键进入**：主面板显示本地工作区是否就绪，点「在 DSH 中打开」会在右侧内置浏览器打开 `http://127.0.0.1:<端口>/#/basic/user`；也可在系统浏览器或新窗口中打开。打开后可用内置浏览器的「全屏」按钮铺满窗口。
- **自动管理本地服务**：启用插件后，Host 部分在回环地址启动静态服务器，无需另外启动 Prompt Optimizer。停用插件时，由插件启动的服务随之关闭。
- **与独立部署共存**：如果已有的独立部署占用首选端口，插件不会强行复用或结束它，而是使用自带构建并顺延到下一个可用端口；原部署的数据不受影响。
- **跟随 DSH 主题与语言**：插件自己的入口页使用 DSH 的主题变量、中文 / English 文案，适配窄屏和键盘焦点。完整的 Prompt Optimizer 页面保留其自身的外观。

## 安装

要求 DSH `0.3.0-rc.4` 或兼容的 `0.3.x`（`engines.dsh: ^0.3.0-rc.4`）。无需构建，也没有第三方 npm 依赖。

```powershell
git clone https://github.com/zyvrel/dsh-prompt-optimizer.git
```

在 DSH 打开 **插件 → 添加插件**，选择克隆下来的 `dsh-prompt-optimizer` 目录。安装并启用后，左侧栏出现 **提示词优化**（英文界面为 **Prompt optimizer**）。

> 插件可以放在任意路径。DSH 以目录链接方式安装本地 bundle，包名为 `@local/prompt-optimizer`。

## 使用

1. 点击左侧栏「提示词优化」，等待右上角状态变成「本地工作区已就绪」。
2. 点 **在 DSH 中打开**，完整工作区在右侧内置浏览器中打开。
3. 首次使用可在工作区右侧的**快速开始**卡片粘贴 API Key（如 DeepSeek），或到 **模型连接** 配置 DeepSeek、OpenAI、Gemini、本地 Ollama 等服务。打开后若想铺满窗口，可点右侧浏览器顶部的全屏按钮。
4. 输入原始提示词、选择优化模板或模式，开始优化；右侧可测试并对比优化前后的回答。

如果当前 DSH 没有可用的内置浏览器，页面会给出提示；此时使用 **在系统浏览器打开**，或点「复制地址」后手动粘贴到浏览器。

### 关于数据

- 模型 API Key、历史记录、模板和收藏等由 Prompt Optimizer 保存在**浏览器的本地存储**中，不会经过插件作者或 DeepSeek 服务器。
- 优化请求由 Prompt Optimizer 的浏览器页面**直接发送给你在应用里配置的模型服务商**。敏感提示词请留意对应服务商的数据政策。
- DSH 内置浏览器与系统浏览器使用不同的浏览器配置（存储不互通）。在哪个浏览器里连接模型，历史和密钥就保存在哪里；想沿用原来在系统浏览器里的配置，请用「在系统浏览器打开」。DSH 内的数据在停用插件后仍会保留。
- 插件默认使用 8081 端口。换端口后是新的浏览器 origin，原端口下的本地数据不会自动迁移。
- 本地服务只监听 `127.0.0.1`，不监听局域网地址；响应带 CSP 等安全头，只允许回环页面作为 frame ancestor。

## 配置

通常不需要配置。需要固定首选端口时，在 DSH 的 `cordis.patch.yml` 中为该插件行增加：

```yaml
- id: prompt-optimizer
  name: '@local/prompt-optimizer'
  config:
    port: 8090
```

`port` 是首选端口（1024–65535），被占用时仍会向后尝试最多 10 个端口。

## 目录

| 路径 | 作用 |
| --- | --- |
| `index.js` | Host 入口：回环静态服务器（带允许 DSH 内置浏览器嵌入的 CSP）、健康检查、`/prompt-optimizer/api/status` 状态接口与生命周期清理 |
| `client.js` | Client 入口：新面板的 React 界面；左侧栏入口；通过 DSH 内置浏览器打开工作区 |
| `cordis.patch.yml` | Bundle 补丁，插入 `prompt-optimizer` 行 |
| `web-dist/` | 上游 Prompt Optimizer v2.19.2 构建产物（未修改） |
| `icon.svg`、`locale/` | 原创图标、英文和中文标题 / 描述文案 |
| `verification/` | Host 自测脚本与脱敏后的界面截图 |
| `LICENSE` | 上游 Prompt Optimizer 的 AGPL-3.0-only 许可证 |

## 开发与验证

需要 Node.js 24+。在插件目录运行：

```powershell
# JavaScript 语法
node --check client.js
node --check index.js

# Host 静态服务器 / 状态接口 / 端口顺延 / 清理行为
node verification/test-host.mjs
```

`verification/test-host.mjs` 用最小 fake context 载入 Host 插件并实际请求本地服务，验证首页、SPA 回退、404、405、CSP、状态接口、停用清理，以及首选端口被旧服务占用时顺延到新端口并继续提供可嵌入的响应头（19 项断言通过）。

### 发布前已在 DSH 中验证

- Plugin Manager 安装结果为 `application: applied`、`warnings: []`；实时 `Config` 与 `Slots` 检查确认 `@local/prompt-optimizer` 已启用，`main` 与 `sidebar.panellist` 的 `prompt-optimizer` 注册为 active。
- 真实 DSH 页面中，左侧栏显示「提示词优化」入口，面板状态变成「本地工作区已就绪」。
- 点击「在 DSH 中打开」后，内置浏览器实际创建指向 `http://127.0.0.1:8081/#/basic/user` 的 iframe，并完整渲染上游 Prompt Optimizer 工作区；点内置浏览器「全屏」可铺满窗口。见上图。
- 临时切换深色主题和英文界面后，插件入口页使用 DSH theme token 正常呈现，英文文案无缺失键；测试后已恢复原设置。
- 插件管理页的已安装列表显示原创图标、标题、描述与启用开关；详情页显示中文描述与 README，无元数据诊断或回退异常。
- 验证局限：没有配置任何模型 API Key，也没有实际发起提示词优化或模型测试请求（这需要用户自己的模型凭据与额度）；模型连接、优化质量和上游应用的完整功能仍由上游 v2.19.2 提供。未逐一验证其他 DSH 版本或非 Windows 环境。

### 截图与隐私

仓库里的介绍截图只包含插件自己的界面，以及上游应用首次打开时的空白示例工作区。截图已经裁掉 DSH 侧栏，因此不包含本地工作区名称、会话标题、账号信息或任何提示词内容；仓库中也不包含用户配置或 API Key。

## 已知限制

- 这是把**上游完整 Web 应用**接入 DSH 的封装插件，不是把 Prompt Optimizer 的界面用 DSH 原生组件重写。应用内页面保持自身主题，不跟随 DSH 明暗切换；DSH 入口页跟随主题。
- 工作区内的能力、模型供应商支持和行为取决于上游 v2.19.2；插件未修改其前端代码。
- 首次使用必须自行配置可用的模型与凭据；插件不附带任何 API Key 或额度。
- 本插件未把 Prompt Optimizer 官方 MCP Server 的工具注册为 DSH Agent 工具；它提供的是可视化工作区入口。
- DSH 升级到与 `^0.3.0-rc.4` 不兼容的下一版本前，需要重新核对兼容范围。

## 许可证与来源

- 上游应用：[linshenkx/prompt-optimizer](https://github.com/linshenkx/prompt-optimizer)，版本 v2.19.2，许可证 **AGPL-3.0-only**。随附的 `web-dist/` 是该版本构建产物；许可证见 `LICENSE`。
- 插件封装代码以 **AGPL-3.0-only** 发布，以与随附的上游构建保持一致。版权与归属说明见 [`NOTICE.md`](NOTICE.md)。Prompt Optimizer 名称与商标归其权利人所有；本插件使用原创图标，未使用上游品牌标识。

## English

A community plugin that brings the complete **Prompt Optimizer v2.19.2** workspace from [linshenkx/prompt-optimizer](https://github.com/linshenkx/prompt-optimizer) into DeepSeek Harness (DSH). Requires DSH `0.3.0-rc.4` (compatible `0.3.x`).

Clone this repository, then use **Plugins → Add plugin** in DSH and pick the `dsh-prompt-optimizer` directory. A **Prompt optimizer** entry appears in the left sidebar. The Host plugin starts the bundled workspace on a loopback port; **Open in DSH** shows the full app in DSH's built-in browser, beside your conversation. You can also open it in your system browser. Configure your own model and API key inside the workspace on first use; the plugin ships no credentials. Model keys and history stay in browser storage, and DSH's built-in browser and your system browser keep separate data.

The screenshots in this README show only the plugin UI and the upstream app's empty default workspace. They are cropped to exclude the user's DSH sidebar, workspaces, session titles and account details.

Licensed under AGPL-3.0-only. This is not an official DeepSeek or Prompt Optimizer release.
