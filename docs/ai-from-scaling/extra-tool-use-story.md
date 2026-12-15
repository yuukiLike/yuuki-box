---
prev: false
next: false
---

# 工具调用简史

## 一次读取经过谁

假设要从外部服务读取 `notes.md`。宿主先通过 MCP 发现工具，再把可用的工具描述交给模型。

<ol class="process-flow">
  <li><b>模型</b>提出 read_file 和路径</li>
  <li><b>Harness</b>检查路径和权限</li>
  <li><b>MCP 客户端</b>发出 tools/call</li>
  <li><b>服务</b>读取文件并返回内容</li>
</ol>

**Function calling** 让模型用结构化参数表达动作。**MCP** 约定应用怎样发现和调用外部工具。**Harness** 负责执行决策、回传结果和停止条件。换成本地函数，应用也可以直接执行。

[对照真实报文](../ai-communication/04-mcp.md) · [工具调用循环](03-build-a-harness.md) · [权限检查](../agent-engineering/02-mcp-policy.md)

## 2023 年的三种执行方式

| 接口 | 谁执行 | 需要检查 |
| --- | --- | --- |
| [Plugins](https://openai.com/index/chatgpt-plugins/) | 平台发起请求，第三方服务处理业务 | 身份、用户确认和业务结果 |
| [Code Interpreter](https://openai.com/index/chatgpt-plugins/) | 托管环境运行模型写的 Python | 资源限制、报错与产物 |
| [Function calling](https://openai.com/index/function-calling-and-other-api-updates/) | 应用收到函数名和参数，自行执行或委托服务 | 参数、权限和执行回执 |

3 月 23 日公布前两种方式，6 月 13 日发布函数调用。结构化参数仍需要校验。凭据由程序管理。

## 从单次动作到持续执行

- **发现工具**　2024 年 11 月 25 日[发布的 MCP](https://www.anthropic.com/news/model-context-protocol)让应用和服务各自实现协议，减少两两适配。连接时仍要匹配版本、能力与授权。
- **管理循环**　编码 Agent 要在多次读写、搜索和测试之间保存进度。遇到重复调用或失败时，步数、预算、审批和检查点决定能否继续。[故障验证](04-experiments.md)
- **复用任务**　[Agent Skills](https://claude.com/resources/articles/skills) 于 2025 年 10 月 16 日推出，12 月 18 日发布为开放标准。以检查文档链接为例，先匹配名称和描述，再读 `SKILL.md`，按需加载脚本与资料。[渐进加载](https://www.anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills) · [Skills 结构](../agent-engineering/03-skills-structure.md)

<details>
<summary>早期研究分别解决了什么问题？</summary>

以下按研究问题归类，各项目并行发展。

- **动作可行吗**　[WebGPT](https://arxiv.org/abs/2112.09332)（2021）把搜索和引用引入回答。[SayCan](https://arxiv.org/abs/2204.01691)（2022）根据环境判断机器人能否执行候选动作。
- **如何选择工具**　[MRKL](https://arxiv.org/abs/2205.00445)用路由器选择模块，[LangChain](https://github.com/langchain-ai/langchain)封装工具接口。[HuggingGPT](https://arxiv.org/abs/2303.17580)调度多个模型，[Gorilla](https://arxiv.org/abs/2305.15334)研究 API 检索。
- **何时调用**　[ReAct](https://arxiv.org/abs/2210.03629)（2022）让动作和观察交替进行。[Toolformer](https://arxiv.org/abs/2302.04761)（2023）训练模型插入有助于后续预测的 API 调用。
- **如何延续任务**　[AutoGPT](https://github.com/Significant-Gravitas/AutoGPT) 和 [BabyAGI](https://github.com/yoheinakajima/babyagi) 展示自主任务循环。[Voyager](https://arxiv.org/abs/2305.16291) 将成功的代码动作存入技能库。

</details>

<details>
<summary>工作流与界面操作怎样接入？</summary>

[Dify](https://github.com/langgenius/dify) 和 [n8n](https://github.com/n8n-io/n8n) 把预设步骤和模型选择放在同一流程中。例如先固定天气数据源，再由模型挑选需要解释的时段。

[Computer use](https://www.anthropic.com/news/3-5-models-and-computer-use) 和 [Operator](https://openai.com/index/introducing-operator/) 将动作扩展到图形界面。执行点击或输入后，需要重新观察页面来确认结果。

[观察与验证](../agent-engineering/computer-use.md) · [cua_repl](../agent-engineering/cua-repl.md) · [工具对照](../agent-engineering/computer-use-ecosystem.md)

</details>
