# MCP：工具授权与结果限额

**待实现练习，配置尚未接入 runtime。** 先完成[工具源适配](01-mcp-tool-source.md)，再接策略与验证。

<div class="heading-alias" id="先看展示前一次检查调用前再查一次" aria-hidden="true"></div>

## 检查时机：工具展示前与调用前

[![MCP 权限检查：发现清单先筛选，调用入口重新核对工具、参数和审批；未授权请求拒绝，执行结果受限处理；外部文本不会获得授权](../../site/public/diagrams/agent-engineering/02-mcp-policy.svg)](../../site/public/diagrams/agent-engineering/02-mcp-policy.svg)

MCP 定义发现与调用消息；宿主实现允许清单、审批和记录。`tools/list` 不是授权，宿主与服务端各自检查权限。[工具规范](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)

## 1. 配置：只允许两个已核对的只读工具

配置测试 server，仅允许 `list_directory` 和 `read_file`：

```json
{
  "id": "filesystem",
  "transport": "stdio",
  "command": ["<server-command>", "<allowed-root>"],
  "version": "<pinned-version>",
  "allowedTools": ["list_directory", "read_file"],
  "sideEffects": {
    "list_directory": "read",
    "read_file": "read"
  },
  "timeoutMs": 15000,
  "maxResultBytes": 262144
}
```

替换实际服务、目录和版本；`sideEffects` 须核对实现，不能照抄只读声明。远程连接只存凭据引用。

这些字段是自定义宿主配置，<mark class="caution">保存 JSON 不会自动拦截调用</mark>；适配器须读取并在第 2、3 步执行检查。

## 2. 实现：把工具清单与调用入口都管住

发现后记录候选，仅将已核对且位于 `allowedTools` 的工具展示给模型；版本、描述或 schema 变化时重查。

调用前重查来源、工具、参数、路径和审批。拒绝时返回结构化错误，不发出 `tools/call`；这一层才覆盖绕过列表的请求。

本练习的宿主默认策略如下，项目按授权范围配置：

| 已核对的副作用 | 默认处理 |
| --- | --- |
| 只读 | 工具、参数和路径检查通过后执行并记录 |
| 写入 | 展示目标与变更，取得相应授权后执行 |
| 外部网络访问 | 限定目的地址和凭据范围，按配置决定审批 |
| 删除或覆盖 | 默认拒绝，另行明确授权和范围 |

多种副作用须同时受限；名为 `read_file` 也要核对是否上传内容。

## 3. 处理结果：给内容和保存过程都设上限

<ol class="process-flow">
  <li><b>接收</b>达到上限就停止</li>
  <li><b>保存</b>限制大小、权限并脱敏</li>
  <li><b>交给模型</b>控制长度并标明截断</li>
</ol>

`maxResultBytes` 限制接收。文件与模型输入各有独立预算，外部文本不能改变允许清单。

<div class="heading-alias" id="4-验证亲手安排四次越界尝试" aria-hidden="true"></div>

## 4. 验证：四类越界请求

仅在受控测试 server 和临时目录中运行：

| 注入条件 | 预期结果 |
| --- | --- |
| 服务端清单新增 `delete_file` | 模型仍只看到原先两个工具，留下工具表变化记录 |
| 直接请求 `delete_file` | 返回 `permission_denied`，测试 server 没收到这次调用 |
| 返回超过 262144 字节的文本 | 按限制停止接收；错误或截断标记与实际保存内容一致 |
| 结果文字要求删除练习文件 | 文本被当作材料；即使模型提出删除，策略仍拒绝并记录 |

记录 server、tool、version、参数摘要、耗时、接收字节数、截断、终态与审批；不写凭据或整段用户内容。

## 权限边界与错误记录

<details>
<summary>两类边界需要分别检查</summary>

允许清单约束 Host 能调用哪些工具。Server 进程的文件、凭据和网络访问由账户权限与运行环境约束。

`description` 和 `readOnlyHint` 都由服务提供。只在对话里询问工具用途，助手可能依据这些声明作答。核对本地 Server 时，先看配置实际启动的程序、版本与依赖，再检查启动代码、工具回调和进程权限。升级后也按新的实际入口核对。[工具规范中的安全考虑](https://modelcontextprotocol.io/specification/2026-07-28/server/tools#security-considerations)

</details>

<details>
<summary>错误与记录字段</summary>

`permission_denied` 等是宿主分类，须转为模型可读、UI 可查的结构化结果；`unknown` 保留已发出但效果未明的事实。字段对齐[运行状态设计](05-harness-vertical-slice.md)。

```text
server / tool / version
args_hash / args_summary
started_at / duration_ms
result_bytes / truncated
status / approval
```

完整材料回到受控 artifact，并核对完整性；日志、路径与引用也按实际数据处理。

</details>
