import { useContext } from "react";
import {
  NotificationContext,
  type NotificationContextType,
} from "../contexts/NotificationContext";

export function useNotify(): NotificationContextType["addNotification"] {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error("useNotify must be used within NotificationProvider");
  }
  return context.addNotification;
}
