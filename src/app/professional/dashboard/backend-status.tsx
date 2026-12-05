"use client";

import { useEffect, useState } from "react";

type ApiHealth = {
  status: "ok";
  service: "psychological-support";
  mode: "demo";
};

type ConnectionStatus = "checking" | "connected" | "unavailable";

const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

function isApiHealth(value: unknown): value is ApiHealth {
  return (
    typeof value === "object" &&
    value !== null &&
    "status" in value &&
    value.status === "ok" &&
    "service" in value &&
    value.service === "psychological-support" &&
    "mode" in value &&
    value.mode === "demo"
  );
}

export default function BackendStatus() {
  const [status, setStatus] = useState<ConnectionStatus>("checking");

  useEffect(() => {
    const controller = new AbortController();

    async function checkApi() {
      try {
        const response = await fetch(
          new URL("/api/psychological-support/health", apiBaseUrl),
          { cache: "no-store", signal: controller.signal },
        );
        const data: unknown = await response.json();

        if (!response.ok || !isApiHealth(data)) {
          throw new Error("The psychological support API health check failed.");
        }

        setStatus("connected");
      } catch {
        if (!controller.signal.aborted) {
          setStatus("unavailable");
        }
      }
    }

    void checkApi();
    return () => controller.abort();
  }, []);

  const message =
    status === "connected"
      ? "API connected · demo only"
      : status === "checking"
        ? "Checking API…"
        : "API unavailable · fictional data only";

  return (
    <span className={`api-status ${status}`} role="status" aria-live="polite">
      {message}
    </span>
  );
}
