"use client";
import { useEffect, useState } from "react";
import Snowfall from "react-snowfall";

const SnowEffect = () => {
  const [documentVisible, setDocumentVisible] = useState(true);
  const [count, setCount] = useState(110);

  // Don't burn frames on snowfall nobody can see; resume exactly where it left.
  useEffect(() => {
    const sync = () => setDocumentVisible(document.visibilityState !== "hidden");
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 767px)");
    const sync = () => setCount(query.matches ? 48 : 110);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  if (!documentVisible) return null;

  return (
    <div className="snow-effect z-50" style={{ pointerEvents: "none" }}>
      <Snowfall snowflakeCount={count} color="#FFFAFA" />
    </div>
  );
};

export default SnowEffect;
