// 网页和 MCP 服务共用的三个回调。fixed 只在对照修复时开启。
export const uri = 'review://pulls/42';
export const amounts = [99, 100, 101];

export function reviewPrompt({ focus }) {
  const text = focus === 'boundary'
    ? '请审查 PR #42。找出免运费门槛的边界错误，给出一个反例和最小修复。'
    : '请给 PR #42 设计回归测试。列出门槛前、门槛上、门槛后的输入和预期运费。';
  return {
    messages: [
      { role: 'user', content: { type: 'text', text } },
      { role: 'user', content: { type: 'resource_link', uri, name: 'PR #42 · 订单运费' } },
    ],
  };
}

export function reviewVersion(fixed = false) {
  const shippingFee = fixed
    ? function shippingFee(amount) { return amount >= 100 ? 0 : 8; }
    : function shippingFee(amount) { return amount > 100 ? 0 : 8; };

  function readPullRequest(address) {
    const text = '订单满 100 元免运费，其余收 8 元。\n\n' + shippingFee.toString();
    return { contents: [{ uri: address.href, mimeType: 'text/plain', text }] };
  }

  function checkShipping({ amount }) {
    const expected = amount >= 100 ? 0 : 8;
    const actual = shippingFee(amount);
    return {
      content: [{ type: 'text', text: `订单 ${amount} 元，预期运费 ${expected} 元，实际 ${actual} 元。` }],
      structuredContent: { amount, expected, actual, passed: actual === expected },
    };
  }

  return { readPullRequest, checkShipping };
}
