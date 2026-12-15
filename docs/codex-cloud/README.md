# 云端 Codex：环境、任务与验证

<div class="heading-alias" id="最快开始先用-for-safe" aria-hidden="true"></div>

## 起步：for-safe 只读任务

<ol class="process-flow">
  <li><b>环境</b>发布或复用配置</li>
  <li><b>任务</b>只读 README 和目录</li>
  <li><b>验收</b>按文件路径核对摘要</li>
</ol>

按[第一条任务](01-for-safe.md)创建并发布环境，已有环境可以复用。首轮无需改代码、构建或连接设备。任务在云端运行，本机休眠后仍可继续。

[云端资源实测](cloud-machine.md) · [官方起步流程](https://learn.chatgpt.com/docs/cloud)

<details id="三个项目怎样选">
<summary>三个项目怎样选？</summary>

| 项目 | 这次探索什么 | 第一份交付 | 本地继续验什么 |
| --- | --- | --- | --- |
| [for-safe](01-for-safe.md) | 从规格中拆出可验证的任务 | 有文件依据的任务划分 | macOS 权限、Wi-Fi、蓝牙与真实设备 |
| [for-job](03-for-job.md) | 已有 Web 项目的检查与小改动 | 当前提交的检查基线，再做备份恢复与导出回归 | 版式、字体、旧稿与 iPhone／iCloud |
| [agent-symphony](04-agent-symphony.md) | 用事件样本验证观察结果是否可靠 | 事件、存储与 HTTP 检查，再做界面回归 | 本地宿主 Hooks 接入、真实声音与听感 |

各项目先在自己的环境跑检查，记录改动前的结果。[社区案例](02-community.md) · [Issue 自动化](../issue-garden/README.md) · [并行实验](05-issue-to-pr.md)

</details>

<details>
<summary>环境、任务与 PR</summary>

<div class="heading-alias" id="先记三个词" aria-hidden="true"></div>

<div class="heading-alias" id="基础概念" aria-hidden="true"></div>

- **环境**保存仓库、依赖和访问配置。用 Publish 发布环境，之后的新任务从该状态开始。
- **任务**有独立的工作区。同一任务可以继续，新任务之间的文件改动相互独立。
- **PR** 提交代码供审查。保留改动要提交到 Git，合并前核对差异和验证记录。

[环境与状态](https://learn.chatgpt.com/docs/environments/cloud-environments#reuse-and-update-saved-state)

新版云端环境使用虚拟机，Legacy 使用容器。新版默认保留最近启动或恢复后 7 天内的可恢复状态。硬件按环境核实，重要结果另存。[环境规格与限制](https://learn.chatgpt.com/docs/environments/cloud-environments)

</details>

<details id="for-safe云端与本地验收">
<summary>for-safe 要在 Mac 上验证什么？</summary>

<div class="heading-alias" id="for-safe什么交给云端什么回到-mac" aria-hidden="true"></div>

`for-safe` 仍处规格阶段，无可运行应用或测试；下表为任务划分建议。

| 工作 | 云端适合完成的部分 | 还需要的证据 |
| --- | --- | --- |
| 阅读规格、拆任务 | 找矛盾、列未知项、拟定验收条件 | 对照原文确认没有扩大范围 |
| 结果分类、脱敏与导出 | 实现不依赖系统 API 的逻辑，运行样本测试 | 样本只能证明规则处理正确 |
| 任务状态与取消 | 模拟迟到回调、重跑与取消 | Mac 验原生适配器是否停止 |
| Wi-Fi / 蓝牙扫描 | 编写接口、模拟数据、错误处理与测试方案 | 真设备、权限、开关与休眠恢复 |
| 麦克风 / 屏幕等访问归因 | 整理 API 证据和待验证假设 | 实际 macOS、应用身份与权限 |

**模拟通过不代表真机通过**；云端看不到本机周围无线设备，自有 Mac 服务也须在该 Mac 验收。

依据另一个项目 `~/codex/for-safe/docs/spec/` 的架构、交付、敏感访问规格；本站不附代码，以目标仓库实际文件为准。

</details>

<details id="套餐用量与-api-账单">
<summary>套餐用量与 API 账单</summary>

<div class="heading-alias" id="额度云端和本地会互相影响吗" aria-hidden="true"></div>

**ChatGPT 登录的本地与云端 Codex 共享套餐用量。** 消耗随任务变化，余额与重置看[用量面板](https://chatgpt.com/codex/settings/usage)。 [计费说明](https://learn.chatgpt.com/docs/pricing)

API balance 属 API 账单；订阅赠额不支持 Codex API。云端登录态不需填 API key。 [API 赠额适用范围](https://developers.openai.com/api/docs/guides/chatgpt-api-credits)

</details>

起步流程核对于 2026-11-01，产品规则核对于 2026-10-29。旧版截图标为 Legacy。[版本差异](https://learn.chatgpt.com/docs/environments/cloud-environments)
