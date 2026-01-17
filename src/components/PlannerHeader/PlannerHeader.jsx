import flatpickr from "flatpickr";
import { useEffect, useRef } from "react";
import "flatpickr/dist/flatpickr.min.css";

import "./PlannerHeader.css";

export const DRIVERS = [
  {
    id: "driver-1",
    name: "Sachin Meelu",
    licence: "002153614",
    rule: "Standard Solo",
    timezone: "VIC (UTC +10:00)",
    timezoneOffset: "+10:00",
  },
  {
    id: "driver-2",
    name: "Alex Brown",
    licence: "002153615",
    rule: "Standard Solo",
    timezone: "VIC (UTC +10:00)",
    timezoneOffset: "+10:00",
  },
];

export default function PlannerHeader({
  driverId,
  setDriverId,
  startISO,
  setStartISO,
  endISO,
  setEndISO,
  onSaveAll,
  onReset,
}) {
  const dateInputRef = useRef(null);
  const fpInstance = useRef(null);

  useEffect(() => {
    if (!dateInputRef.current) return;

    fpInstance.current = flatpickr(dateInputRef.current, {
      mode: "range",
      dateFormat: "Y-m-d",
      showMonths: 2,
      allowInput: false,
      defaultDate: startISO && endISO ? [startISO, endISO] : undefined,

      onReady(_, __, fp) {
        if (startISO && endISO) {
          fp.input.value = `${startISO}  ~  ${endISO}`;
        }
      },

      onClose(selectedDates, _dateStr, fp) {
        if (selectedDates.length !== 2) return;
        const start = fp.formatDate(selectedDates[0], "Y-m-d");
        const end = fp.formatDate(selectedDates[1], "Y-m-d");
        setStartISO(start);
        setEndISO(end);
        fp.input.value = `${start}  ~  ${end}`;
      },
    });

    return () => {
      fpInstance.current?.destroy();
      fpInstance.current = null;
    };
  }); 

  
  useEffect(() => {
    if (!fpInstance.current) return;
    if (!startISO || !endISO) return;

    fpInstance.current.setDate([startISO, endISO], false);
    fpInstance.current.input.value = `${startISO}  ~  ${endISO}`;
  }, [startISO, endISO]);

  return (
    <div className="planner-topbar">
      <div className="planner-title">
        <div className="planner-title-main">Log Check Planner</div>
        <div className="planner-breadcrumb">
          Dashboard &gt; Log Check Planner
        </div>
      </div>
      <div className="planner-controls">
        <div className="planner-controls-left">
          <select
            className="planner-select"
            value={driverId}
            onChange={(e) => setDriverId(e.target.value)}
          >
            {DRIVERS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          <div className="planner-range planner-range--icon">
            <input
              ref={dateInputRef}
              className="planner-date"
              type="text"
              placeholder="YYYY-MM-DD  ~  YYYY-MM-DD"
              readOnly
            />
            <span className="planner-date-icon">📅</span>
          </div>
        </div>
        <div className="planner-actions">
          <button className="planner-btn primary" onClick={onSaveAll}>
            Save
          </button>
          <button className="planner-btn" onClick={onReset}>
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}
