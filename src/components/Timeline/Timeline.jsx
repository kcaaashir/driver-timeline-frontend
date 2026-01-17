import { useEffect, useMemo, useRef, useState } from "react";

import "./Timeline.css";
import { api } from "../../api";
import { indexToISOTime, parseIndexFromISO, formatDisplayDate } from "../../utils/helper";

const BLOCKS = 96;

export default function Timeline({ dateISO, driver, registerSave }) {
  const dragTypeRef = useRef(null);
  const draggingRef = useRef(false);

  const [blocks, setBlocks] = useState(Array(BLOCKS).fill("Rest"));

  const displayDate = useMemo(() => formatDisplayDate(dateISO), [dateISO]);

  const totals = useMemo(() => {
    const workMins = blocks.filter((b) => b === "Work").length * 15;
    const restMins = blocks.filter((b) => b === "Rest").length * 15;

    const fmt = (mins) =>
      `${Math.floor(mins / 60)} hr ${String(mins % 60).padStart(2, "0")} min`;

    return { work: fmt(workMins), rest: fmt(restMins) };
  }, [blocks]);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get("/api/timeline", {
          params: { driverId: driver.id, date: dateISO },
        });

        if (!res.data?.length) {
          setBlocks(Array(BLOCKS).fill("Rest"));
          return;
        }

        const next = Array(BLOCKS).fill("Rest");

        res.data.forEach((e, i) => {
          const start = parseIndexFromISO(e.start_time);
          const end =
            i < res.data.length - 1
              ? parseIndexFromISO(res.data[i + 1].start_time)
              : BLOCKS;

          for (let b = start; b < end; b++) next[b] = e.event_type;
        });

        setBlocks(next);
      } catch (err) {
        console.error(err);
        setBlocks(Array(BLOCKS).fill("Rest"));
      }
    };

    load();
  }, [dateISO, driver.id]);


  const buildEventsPayload = () => {
    const events = [];
    let prev = "Rest";

    for (let i = 0; i < BLOCKS; i++) {
      const cur = blocks[i];
      if (cur !== prev) {
        events.push({
          startTime: indexToISOTime(i, dateISO, driver.timezoneOffset),
          eventType: cur,
        });
        prev = cur;
      }
    }

    return events;
  };

  const saveDay = async () => {
    await api.post("/api/timeline", {
      driverId: driver.id,
      date: dateISO,
      events: buildEventsPayload(),
    });
  };

  useEffect(() => {
    registerSave?.(dateISO, saveDay);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateISO, blocks, driver.id]);

  const update = (i, type) => {
    setBlocks((p) => {
      const n = [...p];
      n[i] = type;
      return n;
    });
  };

  const onMouseDown = (i) => {
    draggingRef.current = true;
    const next = blocks[i] === "Work" ? "Rest" : "Work";
    dragTypeRef.current = next;
    update(i, next);
  };

  const onMouseEnter = (i) => {
    if (!draggingRef.current) return;
    if (!dragTypeRef.current) return;
    update(i, dragTypeRef.current);
  };

  const endDrag = () => {
    draggingRef.current = false;
    dragTypeRef.current = null;
  };


  const renderRow = (label, total) => (
    <tr>
      <td className="cell-label row-label">{label}</td>
      <td className="cell-track">
        <div className="track-grid">
          {blocks.map((b, i) => (
            <div
              key={i}
              className={[
                "block",
                (i + 1) % 4 === 0 ? "hour-sep" : "",
                b === label ? label.toLowerCase() : "inactive",
              ].join(" ")}
              onMouseDown={() => onMouseDown(i)}
              onMouseEnter={() => onMouseEnter(i)}
            />
          ))}
        </div>
      </td>
      <td className="cell-total">
        <div className="total-box">
          <div className="total-label">Total {label}</div>
          <div className="total-value">{total}</div>
        </div>
      </td>
    </tr>
  );

  return (
    <div>
      <div className="day-strip">
        <div className="day-title">{displayDate}</div>
      </div>
      <div className="timeline-card" onMouseUp={endDrag} onMouseLeave={endDrag}>
        <div className="timeline-card-header">
          <div className="driver-mini">
            <div className="driver-mini-label">Driver</div>
            <div className="driver-mini-name">{driver.name}</div>
          </div>

          <div className="header-metas">
            <div className="meta meta-select">
              <select value={driver.rule} disabled>
                <option>{driver.rule}</option>
              </select>
            </div>

            <div className="meta">
              <div className="meta-label">Time Zone</div>
              <div className="meta-value">{driver.timezone}</div>
            </div>

            <div className="meta">
              <div className="meta-label">Licence Number</div>
              <div className="meta-value">{driver.licence}</div>
            </div>
          </div>
        </div>
        <div className="timeline-table-wrap">
          <table className="timeline-table" cellSpacing="0" cellPadding="0">
            <tbody>
              <tr className="hours-row">
                <td className="cell-label hours-left" />
                <td className="cell-track hours-track">
                  <div className="hours-line hours-25">
                    <div className="hour-tick">
                      <span className="hour-icon moon">🌙</span>
                    </div>
                    {Array.from({ length: 11 }).map((_, i) => (
                      <div key={`h-${i + 1}`} className="hour-tick">
                        <span className="hour-text">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                      </div>
                    ))}
                    <div className="hour-tick">
                      <span className="hour-icon sun">☀️</span>
                    </div>
                    {Array.from({ length: 11 }).map((_, i) => (
                      <div key={`h-${i + 13}`} className="hour-tick">
                        <span className="hour-text">
                          {String(i + 13).padStart(2, "0")}
                        </span>
                      </div>
                    ))}
                    <div className="hour-tick">
                      <span className="hour-icon moon">🌙</span>
                    </div>
                  </div>

                </td>
                <td className="cell-total hours-right" />
              </tr>
              {renderRow("Work", totals.work)}
              {renderRow("Rest", totals.rest)}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
