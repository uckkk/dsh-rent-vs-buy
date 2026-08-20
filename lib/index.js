import { defineTool } from "@deepseek-ai/dsh-tools";

const name = "租还是买";
const inject = ["tools"];

async function apply(ctx, _config) {
  ctx.tools.register(defineTool({
    name: "rent_vs_buy",
    description: "租还是买：按参数精确计算，返回详细结果。",
    parameters: {"price":{"type":"number","required":true,"description":"房价（元）"},"monthly_rent":{"type":"number","required":true,"description":"月租金（元）"},"years":{"type":"number","description":"对比年限，默认10"},"down_pct":{"type":"number","description":"首付比例%，默认30"},"rate":{"type":"number","description":"房贷年利率%，默认3.5"}},
    output: { schema: { type: "object", additionalProperties: false, properties: { output: { type: "json" } } }, render: (_a, v) => [{ type: "text", text: typeof v.output === "string" ? v.output : JSON.stringify(v.output, null, 2) }] },
    execute: async (args) => ((a) => {
  const r2 = (x) => Math.round(x * 100) / 100;
  const price = Number(a.price), rent = Number(a.monthly_rent), years = Number(a.years || 10);
  const downPct = Number(a.down_pct || 30) / 100, rate = Number(a.rate || 3.5) / 100;
  const down = price * downPct, loan = price - down;
  const n = years * 12, r = rate / 12;
  const mortgage = loan > 0 ? loan * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1) : 0;
  const rentTotal = rent * n;
  const buyTotal = down + mortgage * n;
  const diff = buyTotal - rentTotal;
  return { output: { price, monthly_rent: rent, years, down: r2(down), monthly_mortgage: r2(mortgage), rent_total: r2(rentTotal), buy_total: r2(buyTotal), diff: r2(diff), cheaper: diff <= 0 ? "买房" : "租房", note: "粗略对比：买房总成本=首付+月供×年限；租房=租金×年限。未计入房价涨跌、租金上涨、税费、装修与资金机会成本。" } };
})(args),
  }));
}

export { apply, inject, name };
