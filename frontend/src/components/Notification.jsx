import { useEffect, useState } from "react";
import "../styles/Notification.css";

/**
 * Notification Component
 * Reusable success / error / warning / info toast notification.
 *
 * Props:
 *   type     — "success" | "error" | "warning" | "info"
 *   message  — string message to display
 *   duration — auto-dismiss after ms (default 4000ms, 0 = never)
 *   onClose  — callback when closed
 */
const Notification = ({ type = "success", message, duration = 4000, onClose }) => {
  const [dismissedMessage, setDismissedMessage] = useState(null);

  const handleClose = () => {
    setDismissedMessage(message);
    if (onClose) onClose();
  };

  useEffect(() => {
    if (!message || duration <= 0) return;
    const timer = setTimeout(() => {
      setDismissedMessage(message);
      if (onClose) onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [message, duration, onClose]);

  if (!message || dismissedMessage === message) return null;

  const icons = {
    success: "✅",
    error: "❌",
    warning: "⚠️",
    info: "ℹ️",
  };

  return (
    <div className={`notification notification--${type}`} role="status" aria-live="polite">
      <span className="notification__icon">{icons[type]}</span>
      <span className="notification__message">{message}</span>
      <button
        type="button"
        className="notification__close"
        onClick={handleClose}
        aria-label="Close notification"
      >
        ✕
      </button>
    </div>
  );
};

export default Notification;
