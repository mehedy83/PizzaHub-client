import { Card, CardContent } from "@/components/ui/card";

export function StatCards({ stats }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {stats.map((s) => (
        <Card key={s.label} className="h-full">
          <CardContent className="pt-5">
            <p className="text-3xl">{s.icon}</p>
            <p className="font-display mt-2 text-3xl font-black capitalize">{s.value}</p>
            <p className="text-sm font-semibold text-muted-foreground">{s.label}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// Pure CSS bar chart (no chart library needed).
export function BarChart({ title, data }) {
  const max = Math.max(1, ...data.map((d) => Number(d.value) || 0));
  return (
    <Card>
      <CardContent className="pt-5">
        <h3 className="font-display mb-5 text-xl font-bold">{title}</h3>
        <div className="flex h-48 items-end gap-4">
          {data.map((d) => (
            <div key={d.label} className="flex flex-1 flex-col items-center gap-2">
              <span className="text-sm font-black">{d.value}</span>
              <div
                className="w-full max-w-16 rounded-t-xl bg-gradient-to-t from-[#7f1d1d] to-[#ea580c] transition-all"
                style={{ height: `${Math.max(4, ((Number(d.value) || 0) / max) * 140)}px` }}
              />
              <span className="text-center text-xs font-semibold text-muted-foreground">{d.label}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
