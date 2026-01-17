export const getDatesInRangeISO = (startISO, endISO) => {
  const result = [];
  const [sy, sm, sd] = startISO.split("-").map(Number);
  const [ey, em, ed] = endISO.split("-").map(Number);
  let current = new Date(sy, sm - 1, sd);
  const end = new Date(ey, em - 1, ed);

  while (current <= end) {
    const y = current.getFullYear();
    const m = String(current.getMonth() + 1).padStart(2, "0");
    const d = String(current.getDate()).padStart(2, "0");
    result.push(`${y}-${m}-${d}`);
    current.setDate(current.getDate() + 1);
  }

  return result;
};

export const indexToISOTime = (index, dateISO, offset) => {
  const totalMinutes = index * 15;
  const hh = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
  const mm = String(totalMinutes % 60).padStart(2, "0");
  return `${dateISO}T${hh}:${mm}:00${offset}`;
};


export const parseIndexFromISO = (iso) => {
  const timePart = iso.split("T")[1];
  const [hh, mm] = timePart.split(":");
  return Math.floor((parseInt(hh, 10) * 60 + parseInt(mm, 10)) / 15);
};


export const formatDisplayDate = (dateISO) => {
  const [y, m, d] = dateISO.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString("en-AU", { day: "numeric", month: "long" });
};
