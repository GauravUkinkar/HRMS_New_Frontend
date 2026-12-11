
import React from "react";
import "./PunchOutPopup.scss";

const PunchOutPopup = ({
  open,
  onClose,
  punchInTime,
  punchOutTime,
  attendanceStatus,
  workingDuration,
}) => {
  if (!open) return null;

const parsePunchDate = (value) => {
  if (!value) return null;

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  const str = String(value).trim();

  const match = str.match(
    /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?(?:\.(\d+))?/
  );

  if (match) {
    const [, year, month, day, hour, minute, second = "0", ms = "0"] = match;

    // Treat API clock components as local clock time.
    return new Date(
      Number(year),
      Number(month) - 1,
      Number(day),
      Number(hour),
      Number(minute),
      Number(second),
      Number((ms + "000").slice(0, 3))
    );
  }

  const fallback = new Date(str);
  return Number.isNaN(fallback.getTime()) ? null : fallback;
};

const formatTime = (value) => {
  const date = parsePunchDate(value);
  if (!date) return "-";

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

  const getStatus = () => {
    const status = attendanceStatus?.toUpperCase();

    if (["FULL_DAY", "PRESENT"].includes(status)) {
      return {
        label: "Full Day",
        className: "full-day",
        icon: "✓",
      };
    }

    if (status === "HALF_DAY") {
      return {
        label: "Half Day",
        className: "half-day",
        icon: "◐",
      };
    }

    if (status === "ABSENT") {
      return {
        label: "Absent",
        className: "absent",
        icon: "!",
      };
    }

    return {
      label: attendanceStatus || "Pending",
      className: "pending",
      icon: "i",
    };
  };

  const status = getStatus();

  return (
    <div className="punchout-overlay">
      <div className="punchout-modal">

        <button
          className="punchout-close"
          onClick={onClose}
          aria-label="Close popup"
        >
          ×
        </button>

        <div className="punchout-success-icon">
          <span>✓</span>
        </div>

        <h2>Thank You!</h2>

        <p className="punchout-message">
          You have successfully completed your workday.
          
        </p>

        <div className="punchout-status-section">
          <span className="punchout-status-label">
            Today's Attendance
          </span>

          <div className={`punchout-status ${status.className}`}>
            <span>{status.icon}</span>
            {status.label}
          </div>
        </div>

        <div className="punchout-details">

          <div className="punchout-detail-card">
            <div className="punchout-detail-icon punch-in-icon">
              <span>↗</span>
            </div>

            <div>
              <p>Punch In</p>
              <h3>{formatTime(punchInTime)}</h3>
            </div>
          </div>

          <div className="punchout-detail-card">
            <div className="punchout-detail-icon punch-out-icon">
              <span>↙</span>
            </div>

            <div>
              <p>Punch Out</p>
              <h3>{formatTime(punchOutTime)}</h3>
            </div>
          </div>

        </div>

        <div className="punchout-duration">
          <div className="duration-icon">◷</div>

          <div>
            <p>Total Working Hours</p>
            <h2>{workingDuration || "--"}</h2>
          </div>
        </div>

        <button
          className="punchout-done-btn"
          onClick={onClose}
        >
          Done
        </button>

        <p className="punchout-footer">
          Keep up the great work!
        </p>

      </div>
    </div>
  );
};

export default PunchOutPopup;
