import { Cell, Pie, PieChart } from "recharts";

export function SpendingChart({ categories, total }: { categories: [string, number][]; total: string }) {
  const data = categories.map(([name, value]) => ({ name, value }));
  return (
    <div className="relative mx-auto flex h-[230px] w-full items-center justify-center" role="img" aria-label={`Total spending ${total}`}>
      <PieChart width={240} height={230}>
        <Pie data={data.length ? data : [{ name: "No spending", value: 1 }]} dataKey="value" innerRadius={82} outerRadius={100} paddingAngle={data.length > 1 ? 3 : 0} stroke="none" isAnimationActive={false}>
          {(data.length ? data : [{ name: "empty" }]).map((item, index) => <Cell key={item.name} fill={data.length ? `var(--category-${index % 8 + 1})` : "var(--muted)"} />)}
        </Pie>
      </PieChart>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-20 text-center">
        <span className="text-xs text-muted-foreground">Total spending</span>
        <strong className="mt-1 max-w-[150px] break-words text-xl tabular-nums">{total}</strong>
      </div>
    </div>
  );
}