# AI 开发案例

六个案例的依据是<mark class="caution">公开 PR、团队记录或部署论文</mark>，不是本仓库的运行结果。资料核对：2026-10-22。

[GitHub 实验员](../ai-from-scaling/06-github-lab-mcp.md)用同一断言对照旧代码、候选修改与官方补丁。

## 从复现与修复开始，或核实一次 PR 审查

首次按[Issue 到 PR](02-issue-to-pr.md)定义一个小问题；已有 PR 可先核实一条 [CodeRabbit 审查意见](01-coderabbit-review.md)，无需安装服务。

用[已知错误](05-test-generation.md)检验测试能否抓住回归，按[单任务验证](your-workflow.md#下一次只试一件事)记录版本与验收结果。

## 接任务、追故障、做迁移

| 场景 | 案例与入口 | 已有公开记录 |
| --- | --- | --- |
| 复现与预期明确的小问题 | [Issue 到 PR](02-issue-to-pr.md) | GitHub 团队：测试、审查后部署 |
| 反复发生但根因未明的错误 | [故障诊断与修复](03-error-to-fix.md) | 开发者：Seer 与 Cursor 生成并合并 PR |
| 目标版本明确的迁移 | [限定范围的代码迁移](06-code-migration.md) | AWS 报告了生产 Java 应用的批量迁移 |

## 审 PR、补测试、修漏洞

| 场景 | 案例与入口 | 已有公开记录 |
| --- | --- | --- |
| 待独立审查的 PR | [CodeRabbit 审查](01-coderabbit-review.md) | Nuxt PR 与 Cresta 团队记录 |
| 需要验证有效性的测试 | [生成与验证测试](05-test-generation.md) | Meta 论文：部署与工程师采纳 |
| 待修复的安全告警 | [CodeQL × Autofix](04-security-autofix.md) | GitHub：PR 告警修复数据 |

## 把 Issue、修复、测试与审查串成工作流

[Issue 自动化完整流程](../issue-garden/README.md#workflow)把测试、独立审查与人工验收接到同一份改动上。本项目尚未验证整条流程。
