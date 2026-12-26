import {
  QueryCache,
  QueryClient,
  QueryClientProvider,
  MutationCache,
} from "@tanstack/react-query";
import { useState, useEffect, type ReactNode } from "react";
import { notification } from "../lib/api/client";
export function Providers({
  children,
  fa,
}: {
  children: ReactNode;
  fa: boolean;
}) {
  const [offline, setOffline] = useState(!navigator.onLine);
  const [client] = useState(() => {
    const onError = (err: unknown) => {
      if (notification(err, !navigator.onLine) === "offline") setOffline(true);
    };
    return new QueryClient({
      queryCache: new QueryCache({ onError }),
      mutationCache: new MutationCache({ onError }),
    });
  });
  useEffect(() => {
    function sync() {
      setOffline(!navigator.onLine);
    }
    window.addEventListener("offline", sync);
    window.addEventListener("online", sync);
    return () => {
      window.removeEventListener("offline", sync);
      window.removeEventListener("online", sync);
    };
  }, []);
  return (
    <QueryClientProvider client={client}>
      {offline && (
        <div role="status">
          {fa ? "اتصال قطع شده" : "Offline · using cached data"}
        </div>
      )}
      {children}
    </QueryClientProvider>
  );
}
