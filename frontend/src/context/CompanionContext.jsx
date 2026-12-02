import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useAuth } from "./AuthContext";
import { companionApi } from "@/services/api";
import { friendlyError } from "@/features/adventure/catalog";

const CompanionContext = createContext(null);
const EMPTY = { selected: "mia", catalog: [], sirin_unlocked: false, unlock_completed: 0, unlock_total: 3, stories_seen: [] };

export function CompanionProvider({ children }) {
  const { user, loading } = useAuth();
  const owner = user?.username || "guest";
  const [saved, setSaved] = useState(null);
  const [busy, setBusy] = useState(false);
  const version = useRef(0);
  const lock = useRef(false);
  const state = saved?.owner === owner ? saved.state : EMPTY;
  const ready = saved?.owner === owner;
  const error = ready ? saved.error || "" : "";
  const refresh = useCallback(async () => {
    if (loading) return null;
    const request = ++version.current;
    try {
      const { data } = await companionApi.get();
      if (request !== version.current) return null;
      setSaved({ owner, state: data, error: "" });
      return data;
    } catch (err) {
      if (request === version.current) setSaved((current) => ({ owner,
        state: current?.owner === owner ? current.state : EMPTY, error: friendlyError(err) }));
      return null;
    }
  }, [owner, loading]);
  useEffect(() => {
    const timer = setTimeout(refresh, 0);
    return () => {
      clearTimeout(timer);
      // Invalidate all in-flight requests owned by the previous account.
      // eslint-disable-next-line react-hooks/exhaustive-deps
      version.current++;
    };
  }, [refresh]);
  const mutate = async (action, id) => {
    if (lock.current || loading) return false;
    lock.current = true;
    setBusy(true);
    const request = ++version.current;
    try {
      const { data } = await companionApi[action](id);
      if (request !== version.current) return false;
      setSaved({ owner, state: data, error: "" });
      return true;
    } catch (err) {
      if (request === version.current) setSaved({ owner, state, error: friendlyError(err) });
      return false;
    } finally { lock.current = false; setBusy(false); }
  };
  const profile = state.catalog.find((item) => item.id === state.selected);
  return <CompanionContext.Provider value={{ state, ready, busy, error, refresh,
    id: state.selected, name: profile?.name || "Mia", profile,
    select: (id) => mutate("select", id), acknowledge: (id) => mutate("story", id) }}>{children}</CompanionContext.Provider>;
}
// eslint-disable-next-line react-refresh/only-export-components
export function useCompanion() { return useContext(CompanionContext); }
