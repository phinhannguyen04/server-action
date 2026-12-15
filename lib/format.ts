/** "2026-12-15T08:30:00" là giờ nhà máy: chỉ cắt chuỗi, không quy đổi múi giờ. */
export function formatDateTime(value: string) {
  const [date, time] = value.split("T");
  const [y, m, d] = date.split("-");
  return `${time.slice(0, 5)} ${d}/${m}/${y}`;
}
