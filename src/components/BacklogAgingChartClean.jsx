import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { backlogAgingBuckets } from "../data/backlogDataClean";

const TICKET_TYPE_ORDER = ["Khiếu nại", "Hỏi Giao/Lấy/Trả hàng", "Tư vấn", "Thay đổi thông tin"];

const BUCKET_COLORS = {
  "0-3": "#10b981",
  "4-7": "#f59e0b",
  "8-15": "#f97316",
  "16-30": "#ef4444",
};

export default function BacklogAgingChartClean({
  tickets,
  onCellSelect,
  title = "Biểu đồ Backlog tồn đọng (Aging)",
  subtitle = "Click vào từng phần của biểu đồ để lọc danh sách ticket tồn đọng",
}) {
  const data = TICKET_TYPE_ORDER.map((type) => {
    const entry = { name: type };

    backlogAgingBuckets.forEach((bucket) => {
      const count = tickets.filter(
        (ticket) =>
          ticket.ticketType === type &&
          ticket.backlogDays >= bucket.min &&
          ticket.backlogDays <= bucket.max,
      ).length;

      entry[bucket.key] = count;
    });

    return entry;
  });

  const handleClick = (entry, bucketKey) => {
    if (onCellSelect) {
      onCellSelect(entry.name, bucketKey);
    }
  };

  return (
    <div className="h-full w-full rounded-[28px] border border-[#d8e4ff] bg-white p-6 shadow-[0_12px_35px_rgba(39,83,163,0.10)] transition-colors dark:border-slate-800 dark:bg-slate-950/92">
      <div className="mb-4">
        <div className="mb-1 text-[22px] font-bold text-slate-800 dark:text-slate-100">
          {title}
        </div>
        {subtitle ? (
          <div className="text-[14px] italic text-slate-500 dark:text-slate-400">{subtitle}</div>
        ) : null}
      </div>

      <div className="h-[420px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 5, right: 30, left: 100, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} strokeOpacity={0.1} />
            <XAxis type="number" hide />
            <YAxis
              dataKey="name"
              type="category"
              tick={{ fontSize: 12, fontWeight: "bold" }}
              width={120}
              className="fill-slate-600 dark:fill-slate-300"
            />
            <Tooltip cursor={{ fill: "rgba(59, 130, 246, 0.1)" }} contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)" }} />
            <Legend verticalAlign="top" height={36} />

            {backlogAgingBuckets.map((bucket) => (
              <Bar
                key={bucket.key}
                dataKey={bucket.key}
                name={bucket.label}
                stackId="a"
                fill={BUCKET_COLORS[bucket.key]}
                barSize={32}
                style={{ cursor: "pointer" }}
                onClick={(entry) => handleClick(entry, bucket.key)}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
