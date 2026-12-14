// 一条关系只写一次。两端共用同一个问题，方向由当前页面决定。
export const connections = [
  ['ai-from-scaling/01-understand-models', 'kv-cache/00-first-request', '模型输入', '消息里的哪些内容会成为模型输入？'],
  ['ai-from-scaling/02-train-a-model', 'kv-cache/02-attention-and-kv', '注意力机制', '生成时，哪些数字来自训练，哪些要随输入重新计算？'],
  ['ai-from-scaling/03-build-a-harness', 'ai-from-scaling/00-minimal-mcp', '工具执行', '把本地函数换成独立进程，调用方式会怎样变？'],
  ['ai-from-scaling/04-experiments', 'ai-communication/05-failure', '取消', '客户端停止等待后，执行端还会继续吗？'],
  ['ai-from-scaling/00-codex-mcp', 'ai-communication/04-mcp', '工具发现', '列出了保存工具，怎样确认它真的执行过？'],
  ['mcp-projects/codex-cache-statusline', 'mcp-projects/pr-review', '资源地址', '从工具描述或提示词里拿到 URI 后，谁决定是否读取？'],
  ['mcp-projects/codex-cache-statusline', 'kv-cache/03-prefix-cache-and-yuuki', '缓存命中', '改动消息开头，为什么可能影响整段输入的命中率？'],
  ['ai-from-scaling/07-weatherkit-mcp', 'ai-communication/weather-mcp/01-user-journey', '远程授权', '天气服务搬到远端后，谁来核对用户身份？'],
  ['ai-communication/01-rpc', 'ai-from-scaling/00-minimal-mcp', '跨进程', '读一条笔记时，请求和文件读取分别发生在哪个进程？'],
  ['ai-communication/02-json-rpc', 'ai-from-scaling/03-build-a-harness', '调用编号', '多个结果乱序返回时，怎样找到对应的调用？'],
  ['ai-communication/03-sse', 'learning/rendering-performance', '流式渲染', '事件已经到达，为什么界面还可能卡住？'],
  ['ai-communication/04-mcp', 'agent-engineering/02-mcp-policy', '调用权限', '发现一个工具后，谁决定是否允许执行？'],
  ['ai-communication/04-mcp', 'learning/ui-stability', '界面反馈', '等待工具返回时，怎样让按钮和上次的报文保持原位？'],
  ['ai-communication/05-failure', 'agent-engineering/05-harness-vertical-slice', '运行恢复', '重启后，怎样处理没有收到结果的写入请求？'],
  ['ai-communication/05-failure', 'agent-engineering/08-a2a-runtime', '任务委托', '委托另一个 Agent 审查代码，连接断开后还要再派一次吗？'],
  ['ai-communication/03-sse-http', 'agent-engineering/07-scenario-regression', '断线重连', '重连后怎样验证没有重复消费同一事件？'],
  ['kv-cache/01-from-frontend', 'frontend-foundations/cache-cost', '缓存失效', '输入只改一处，哪些结果还可以沿用？'],
  ['kv-cache/00-why-so-large', 'mcp-projects/codex-cache-statusline', '用量与容量', '缓存命中率和缓存占用的字节数分别衡量什么？'],
  ['kv-cache/04-deepseek-harness', 'agent-engineering/06-context-and-report', '请求装配', '动态内容放在哪里会影响前缀复用？'],
  ['kv-cache/05-pi', 'agent-engineering/openai-api', '用量统计', '用量、单价与账户额度怎样分开核对？'],
  ['ai-from-scaling/06-github-lab-mcp', 'ai-practices/05-test-generation', '回归测试', '怎样确认测试能抓住修改前的错误？'],
  ['ai-practices/02-issue-to-pr', 'issue-garden#task', '任务范围', '一条问题描述还缺哪些条件才能交给 Agent？'],
  ['ai-practices/01-coderabbit-review', 'issue-garden#review', '独立审查', '怎样用复现证据决定是否返修？'],
  ['ai-practices/your-workflow', 'agent-engineering/04-skills-validation', '流程复用', '怎样把一次通过的检查变成以后可重复的验收步骤？'],
  ['agent-engineering/03-skills-structure', 'agent-engineering/hooks', '流程与检查', '写在步骤里的要求，怎样在执行时检查？'],
  ['agent-engineering/01-mcp-tool-source', 'ai-from-scaling/extra-mcp-typescript', '输入校验', '静态类型通过后，为什么仍要检查收到的参数？'],
  ['agent-engineering/computer-use', 'agent-engineering/02-mcp-policy', '动作边界', '同一个保存动作经界面和工具执行时，分别在哪里检查权限？'],
  ['agent-engineering/openai-api-projects', 'tts', '语音', '把一句话转成文本再读出来，分别需要哪两步？'],
  ['wasm/workers-and-memory', 'learning/rendering-performance', '界面响应', '把计算移出主线程后，还有什么成本？'],
  ['wasm/browser-ai', 'windows-local-ai', '本地推理', '模型在哪里加载，推理时占用哪些资源？'],
  ['learning/harness-scenario-lab', 'architecture/technology-assessment', '性能对照', '怎样让不同界面方案处理相同的工作量？'],
  ['learning/apple-reading-sync', 'frontend-foundations/keys-and-maps', '数据身份', '同一篇文章在不同账号下，如何区分进度记录？'],
  ['codex-cloud/01-for-safe', 'issue-garden#roadmap', '只读验证', '允许自动修改之前，可以先取得哪些只读证据？'],
  ['architecture/mac-local-harness', 'agent-engineering/05-harness-vertical-slice', '状态归属', '界面退出后，谁负责保存任务状态？'],
  ['ai-ideas/02-five-new-directions', 'ai-practices/03-error-to-fix', '故障调查', '怎样把一条报错变成可以验证的假设？'],
];

export function connectionsFor(id) {
  return connections.flatMap(([from, to, concept, question]) => {
    const [target, fragment] = to.split('#');
    if (from === id) return [{ concept, question, target, href: `/${target}/${fragment ? '#' + fragment : ''}` }];
    if (target === id) return [{ concept, question, target: from, href: `/${from}/` }];
    return [];
  });
}
