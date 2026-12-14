"use client";

import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "./server";

// Load data from the Express API inside a component.
// const { data, loading, error, reload } = useFetch("/vendor/stats");
export default function useFetch(path, { auth = true } = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(
    async (showLoader = true) => {
      if (!path) return;
      if (showLoader) setLoading(true);
      setError(null);
      try {
        setData(await apiRequest(path, { auth }));
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    },
    [path, auth]
  );

  useEffect(() => {
    load();
  }, [load]);

  // reload() refreshes quietly (no full-page loader) after an action
  return { data, setData, loading, error, reload: () => load(false) };
}
