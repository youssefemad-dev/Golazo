import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from "lucide-react";
import { useNotification } from "../contexts/NotificationContext";

export function NotificationToast() {
  const { notifications, removeNotification } = useNotification();

  const getIcon = (type: string) => {
    switch (type) {
      case "success":
        return (
          <CheckCircle size={20} className="text-green-500 flex-shrink-0" />
        );
      case "error":
        return <AlertCircle size={20} className="text-red-500 flex-shrink-0" />;
      case "warning":
        return (
          <AlertTriangle size={20} className="text-orange-500 flex-shrink-0" />
        );
      case "info":
      default:
        return <Info size={20} className="text-blue-500 flex-shrink-0" />;
    }
  };

  const getBgColor = (type: string) => {
    switch (type) {
      case "success":
        return "bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-900";
      case "error":
        return "bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900";
      case "warning":
        return "bg-orange-50 dark:bg-orange-950/30 border-orange-200 dark:border-orange-900";
      case "info":
      default:
        return "bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-900";
    }
  };

  const getTextColor = (type: string) => {
    switch (type) {
      case "success":
        return "text-green-900 dark:text-green-100";
      case "error":
        return "text-red-900 dark:text-red-100";
      case "warning":
        return "text-orange-900 dark:text-orange-100";
      case "info":
      default:
        return "text-blue-900 dark:text-blue-100";
    }
  };

  return (
    <div className="fixed top-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-96 z-[200] space-y-2 pointer-events-none">
      {notifications.map((notif) => (
        <div
          key={notif.id}
          className={`${getBgColor(notif.type)} ${getTextColor(notif.type)} border rounded-xl p-4 flex items-start gap-3 shadow-xl pointer-events-auto animate-in fade-in slide-in-from-top-2 duration-300`}
        >
          {getIcon(notif.type)}
          <p className="text-sm font-medium flex-1 leading-snug">{notif.message}</p>
          <button
            onClick={() => removeNotification(notif.id)}
            className="flex-shrink-0 hover:opacity-70 transition-opacity mt-0.5"
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
