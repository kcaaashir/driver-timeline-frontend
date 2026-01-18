import { useMemo, useRef, useState } from "react";

import "./App.css";
import { getDatesInRangeISO } from "./utils/helper"
import Timeline from "./components/Timeline/Timeline";
import PlannerHeader, { DRIVERS } from "./components/PlannerHeader/PlannerHeader";

export default function App() {
  const saveHandlersRef = useRef(new Map());

  const [endISO, setEndISO] = useState("2025-08-10");
  const [startISO, setStartISO] = useState("2025-08-05");
  const [driverId, setDriverId] = useState(DRIVERS[0].id);

  const driver = useMemo(() => DRIVERS.find((d) => d.id === driverId), [driverId]);

  const days = useMemo(() => getDatesInRangeISO(startISO, endISO), [startISO, endISO]);

  const registerSave = (dateISO, fn) => {
    saveHandlersRef.current.set(dateISO, fn);
  };

  const saveAll = async () => {
    try {
      for (const d of days) {
        const fn = saveHandlersRef.current.get(d);
        if (fn) await fn();
      }
      alert("All data have been saved successfully.");
    } catch (e) {
      console.error(e);
      alert("Failed to save some days. Check console.");
    }
  };

  const reset = () => {
    alert("Reset can be implemented per-day if needed. Current version reloads from DB on refresh.");
  };

  return (
    <div className="app-shell">
      <PlannerHeader
        driverId={driverId}
        setDriverId={setDriverId}
        startISO={startISO}
        setStartISO={setStartISO}
        endISO={endISO}
        setEndISO={setEndISO}
        onSaveAll={saveAll}
        onReset={reset}
      />

      <div className="planner-content">
        {days.map((dateISO) => (
          <Timeline
            key={`${driver.id}-${dateISO}`}
            dateISO={dateISO}
            driver={driver}
            registerSave={registerSave}
          />
        ))}
      </div>
    </div>
  );
}
