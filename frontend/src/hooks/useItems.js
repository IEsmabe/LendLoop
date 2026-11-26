import { useCallback, useEffect, useState } from "react";
import { api } from "../api";

export default function useItems(session, path) {
  const [items, setItems] = useState([]);
  const [itemsLoading, setItemsLoading] = useState(false);
  const [itemsError, setItemsError] = useState("");
  const [activeItem, setActiveItem] = useState(null);
  const [itemLoading, setItemLoading] = useState(false);
  const [itemError, setItemError] = useState("");
  const [itemReload, setItemReload] = useState(0);

  const loadItems = useCallback(async (filters = {}) => {
    if (!session?.token) return;
    setItemsLoading(true);
    setItemsError("");
    try {
      const data = await api.searchItems(session.token, filters);
      setItems(Array.isArray(data.items) ? data.items : []);
    } catch (error) {
      setItemsError(error.message || "Unable to load listings. Please try again.");
      setItems([]);
    } finally {
      setItemsLoading(false);
    }
  }, [session]);

  useEffect(() => {
    if (session && (path === "/items" || path === "/")) loadItems();
  }, [session, path, loadItems]);

  useEffect(() => {
    const match = path.match(/^\\/items\\/([^/]+)$/);
    if (!session || !match) {
      setActiveItem(null);
      setItemError("");
      return;
    }

    let cancelled = false;
    setItemLoading(true);
    setItemError("");
    setActiveItem(null);

    let itemId;
    try {
      itemId = decodeURIComponent(match[1]);
    } catch {
      setItemError("This item link is invalid.");
      setItemLoading(false);
      return;
    }

    api.getItem(session.token, itemId)
      .then((data) => {
        if (!cancelled) {
          if (!data.item) setItemError("The item could not be found.");
          else setActiveItem(data.item);
        }
      })
      .catch((error) => {
        if (!cancelled) setItemError(error.message || "Unable to load this item.");
      })
      .finally(() => {
        if (!cancelled) setItemLoading(false);
      });

    return () => { cancelled = true; };
  }, [path, session, itemReload]);

  const saveListing = useCallback(async (payload) => {
    const result = await api.createItem(session.token, payload);
    await loadItems();
    return result;
  }, [session, loadItems]);

  const borrowItem = useCallback((payload) => {
    return api.createBorrowRequest(session.token, payload);
  }, [session]);

  const retryItem = useCallback(() => {
    setItemReload((value) => value + 1);
  }, []);

  return {
    items,
    itemsLoading,
    itemsError,
    activeItem,
    itemLoading,
    itemError,
    loadItems,
    saveListing,
    borrowItem,
    retryItem
  };
}
