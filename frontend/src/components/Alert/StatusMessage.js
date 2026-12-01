import React from "react";
import {
  AiOutlineCheckCircle,
  AiOutlineCloseCircle,
  AiOutlineLoading3Quarters,
} from "react-icons/ai";

const StatusMessage = ({ type, message }) => {
  let icon;
  let colorClass;

  switch (type) {
    case "error":
      icon = <AiOutlineCloseCircle className="text-red-500 text-xl shrink-0" />;
      colorClass =
        "bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900";
      break;
    case "success":
      icon = (
        <AiOutlineCheckCircle className="text-emerald-600 dark:text-emerald-400 text-xl shrink-0" />
      );
      colorClass =
        "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900";
      break;
    case "loading":
      icon = (
        <AiOutlineLoading3Quarters className="animate-spin text-blue-600 dark:text-blue-400 text-xl shrink-0" />
      );
      colorClass =
        "bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-900";
      break;
    default:
      icon = null;
      colorClass = "";
  }

  return (
    <div className={`flex items-center px-4 py-3 rounded-lg ${colorClass} gap-3`}>
      {icon}
      <span className="text-sm font-medium">{message}</span>
    </div>
  );
};

export default StatusMessage;
