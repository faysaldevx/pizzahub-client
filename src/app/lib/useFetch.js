"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "./server";

// Load data from the Express API inside a component.
// const { data, loading, error, reload } = useFetch("/vendor/stats");
// Pass null as the path to skip loading.
export default function useFetch(path, { auth = true } = {}) {
  // The result remembers which path it belongs to, so "loading" = "no result for this path yet"
  const [result, setResult] = useState({ path: null, data: null, error: null });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!path) return;
    let ignore = false;
    apiRequest(path, { auth })
      .then((data) => !ignore && setResult({ path, data, error: null }))
      .catch((error) => !ignore && setResult({ path, data: null, error }));
    return () => {
      ignore = true;
    };
  }, [path, auth, version]);

  const isCurrent = result.path === path;

  return {
    data: isCurrent ? result.data : null,
    error: isCurrent ? result.error : null,
    loading: Boolean(path) && !isCurrent,
    // Update the loaded data locally (e.g. after deleting a row)
    setData: (value) =>
      setResult((current) => ({ ...current, data: typeof value === "function" ? value(current.data) : value })),
    // Fetch again quietly (the old data stays on screen until the new data arrives)
    reload: () => setVersion((v) => v + 1),
  };
}
