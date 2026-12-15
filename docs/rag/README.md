---
prev:
  link: /appendix/openai-api-models/
  label: OpenAI API 模型分类与选型
next: false
---

# RAG：检索、引用与资料更新

Retrieval-Augmented Generation（检索增强生成，RAG）先检索相关资料，再让模型据此回答。

## 什么时候需要 RAG

内部手册或政策更新后，模型可能仍按旧规则回答。用一份虚构的导出政策，检查更新前后的回答和引用。

<ol class="process-flow">
  <li><b>提问</b>导出文件能下载几天？</li>
  <li><b>检索</b>找到生效的政策片段</li>
  <li><b>回答</b>给出天数和出处</li>
  <li><b>核对</b>确认版本和日期</li>
</ol>

需 Node.js ≥22.22 和 pnpm。本地脚本负责检索、构造提示，回答由 Codex 或聊天模型生成。

## 1. 检索本地资料

在仓库根目录运行：

<div class="example-pair">

```bash title="运行命令" frame="code" wrap
pnpm rag:policy-retrieval "导出文件可下载几天？"
```

```text title="命中的政策片段" wrap
[policy.txt#1]
演示笔记产品的导出保留政策（虚构）：版本 v1；生效日期 2026-11-01；导出文件可下载14天。
```

</div>

`policy.txt#1` 表示文件与片段编号，可与[政策原文](labs/knowledge/policy.txt)核对。终端还会列出其他匹配片段。

## 2. 交给模型回答

复制终端中 `[交给模型]` 后的完整提示，发送到现有 Codex 会话或聊天模型。

核对模型回答与下列信息是否一致。

```text
按 v1（2026-11-01 生效），导出文件可下载 14 天。[policy.txt#1]
```

打开引用，确认原文支持回答中的天数和生效日期。

## 3. 核对资料不足

<div class="example-pair">

```bash title="资料外的问题" frame="code"
pnpm rag:policy-retrieval "退款多久到账？"
```

```text title="预期结果"
资料不足：没有匹配片段。
```

</div>

没有命中时脚本停止，不构造生成提示；命中片段无法回答问题时，提示也要求模型报告“资料不足”。

<div class="heading-alias" id="下一步更新资料与核对时效" aria-hidden="true"></div>
<div class="heading-alias" id="资料更新与核对时效" aria-hidden="true"></div>

## 4. 更新资料与核对时效

将 [policy.txt](labs/knowledge/policy.txt) 改为：

```text
演示笔记产品的导出保留政策（虚构）
版本 v2；生效日期 2026-11-02
导出文件可下载7天。
```

重跑第一步的命令，将新提示发送到模型。预期回答类似：

```text
按 v2（2026-11-02 生效），导出文件可下载 7 天。[policy.txt#1]
```

脚本每次重新读文件，生效日期和适用范围由人核对。**如果仍回答 14 天，先查命中片段。**

| 命中内容 | 先检查 |
| --- | --- |
| v1 · 14 天 | 核对生效日期，刷新资料和索引 |
| v2 · 7 天 | 检查发给模型的片段、答案和引用 |

正式系统可按发布时间或定时任务同步原文。保留来源、版本与生效日期，将旧版归档供历史查询。

<div class="heading-alias" id="下一步工具接入" aria-hidden="true"></div>

## 5. 换成实际资料

1. 用实际政策或手册替换[资料目录](labs/knowledge/)中的 `.txt`。用空行分段，每段不超过 300 字符，并附来源与生效日期。
2. 用原话、同义问法和资料外问题查询，记录 **问题 / 命中片段 / 回答 / 引用**；无依据时应报告“资料不足”。
3. 更新一条规则后重新提问，确认回答采用新版本。

关键词经常漏掉同义表达时，可加入 embedding（文本向量）语义检索；资料规模增大后再考虑向量索引。先验证资料能被找对、引用能支持回答。

<div class="heading-alias" id="最少代码" aria-hidden="true"></div>

<details>
<summary>实现与脚本检查</summary>

实现：[rag.mjs](labs/rag.mjs)。本例按关键词检索，使用三个函数：

| 部分 | 职责 |
| --- | --- |
| `loadDocuments` | 读取本地 `.txt` 资料 |
| `retrieve` | 按段分块、中文分词、按命中词数排序，最多返回两段，每段最多 300 字符 |
| `buildPrompt` | 合并问题、片段与引用要求；空结果返回 `null` |

资料随提示进入本次上下文；<mark class="key">RAG 不修改模型参数</mark>。

```bash
pnpm rag:policy-retrieval:check
```

检查中文检索、资料不足、引用、片段限制与资料更新；模型回答需另行核对。

</details>
