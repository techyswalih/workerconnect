import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext";
import { addFavorite, listenFavorites, removeFavorite } from "../services/favoriteService";

const EMPTY = new Set();

/** The signed-in customer's favourite workers (like "Favourites" in Swiggy / Uber). */
export function useFavorites() {
  const { user, emailVerified, role } = useAuth();
  const [state, setState] = useState({ uid: null, ids: EMPTY });
  const enabled = !!user && emailVerified && role !== "worker";

  useEffect(() => {
    if (!enabled) return undefined;
    return listenFavorites(
      user.uid,
      (ids) => setState({ uid: user.uid, ids }),
      (error) => console.warn("Favourites unavailable:", error)
    );
  }, [enabled, user]);

  const ids = enabled && state.uid === user.uid ? state.ids : EMPTY;

  const toggle = useCallback(
    async (worker) => {
      if (!enabled) {
        toast("Log in with a customer account to save favourites.");
        return;
      }
      try {
        if (ids.has(worker.id)) {
          await removeFavorite(user.uid, worker.id);
          toast(`${worker.name} removed from favourites.`);
        } else {
          await addFavorite(user.uid, worker);
          toast.success(`${worker.name} saved to favourites.`);
        }
      } catch (error) {
        console.error(error);
        toast.error("Couldn't update favourites. Publish the latest firestore.rules and try again.");
      }
    },
    [enabled, ids, user]
  );

  return { ids, toggle };
}
