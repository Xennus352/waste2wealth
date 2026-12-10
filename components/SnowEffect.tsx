"use client";
import { useEffect, useState } from "react";
import Snowfall from "react-snowfall";

const SnowEffect = () => {
  const [documentVisible, setDocumentVisible] = useState(true);

  // Don't burn frames on snowfall nobody can see; resume exactly where it left.
  useEffect(() => {
    const sync = () => setDocumentVisible(document.visibilityState !== "hidden");
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);

  if (!documentVisible) return null;

  return (
    <div className="z-50" style={{ pointerEvents: "none" }}>
      <Snowfall snowflakeCount={200} color="#FFFAFA" />
    </div>
  );
};

export default SnowEffect;
