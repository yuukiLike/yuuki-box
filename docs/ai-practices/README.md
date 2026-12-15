# AI 开发案例

## 从问题到验收

<ol class="process-flow">
  <li><b>复现</b>用旧版本触发错误</li>
  <li><b>修改</b>限制改动范围</li>
  <li><b>复测</b>用同一条件验证</li>
</ol>

- 问题明确　[从 Issue 到 PR](02-issue-to-pr.md)
- 根因待查　[故障诊断](03-error-to-fix.md)
- 目标版本确定　[代码迁移](06-code-migration.md)
- 收到审查意见　[核实 CodeRabbit 的反馈](01-coderabbit-review.md)
- 缺少回归测试　[生成测试](05-test-generation.md) → [对照三个版本](../ai-from-scaling/06-github-lab-mcp.md)
- 收到安全告警　[CodeQL 与 Autofix](04-security-autofix.md)

[单任务验证](your-workflow.md#下一次只试一件事)记录版本和结果。[Issue 自动化方案](../issue-garden/README.md#workflow)尚未完成整体验证。
