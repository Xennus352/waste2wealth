"use client";

import Assistance from "@/components/ai/Assistance";
import { useAuth } from "@/context/AuthContext";

export default function AssistancePage() {
  const user = useAuth();

  return (
    <div className="page-container points-page is-ai">
      <div className="points-shell">
        <div className="panel points-workspace">
          <div className="points-panel-body">
            <Assistance userId={user?.id as string} />
          </div>
        </div>
      </div>
    </div>
  );
}
