/** "10 phút", "3 ngày"... cho nút chấm. Hàm thuần, nhận khoảng thời gian tính bằng mili giây. */
export function formatInterval(ms: number): { unit: "minute" | "hour" | "day" | "month"; value: number } {
  const minutes = Math.max(1, Math.round(ms / 60_000));
  if (minutes < 60) return { unit: "minute", value: minutes };
  const hours = Math.round(minutes / 60);
  if (hours < 24) return { unit: "hour", value: hours };
  const days = Math.round(hours / 24);
  if (days < 30) return { unit: "day", value: days };
  return { unit: "month", value: Math.max(1, Math.round(days / 30)) };
}

const labels = { minute: "phút", hour: "giờ", day: "ngày", month: "tháng" } as const;
export function intervalLabel(ms: number): string {
  const { unit, value } = formatInterval(ms);
  return value + " " + labels[unit];
}
