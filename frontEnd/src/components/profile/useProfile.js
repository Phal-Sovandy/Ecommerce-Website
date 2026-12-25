import { useCallback, useEffect, useState } from "react";

// Loads an account's details and its orders.
export function useProfile(id, fetchInfo, fetchOrders) {
  const [info, setInfo] = useState(null);
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState("loading");

  const refetchInfo = useCallback(async () => {
    setInfo(await fetchInfo(id));
  }, [id, fetchInfo]);

  const refetchOrders = useCallback(async () => {
    setOrders(await fetchOrders(id));
  }, [id, fetchOrders]);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setStatus("loading");
    Promise.all([fetchInfo(id), fetchOrders(id)])
      .then(([newInfo, newOrders]) => {
        if (!active) return;
        setInfo(newInfo);
        setOrders(newOrders);
        setStatus("ready");
      })
      .catch((error) => {
        console.error("Failed to load profile:", error);
        if (active) setStatus("error");
      });
    return () => {
      active = false;
    };
  }, [id, fetchInfo, fetchOrders]);

  return { info, orders, status, refetchInfo, refetchOrders };
}
