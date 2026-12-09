
import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Table, Tag } from "antd";
import { toast } from "react-toastify";
import MainPanel from "../../comp/MainPanel/MainPanel";
import "./OtherAdminAttendance.scss";

const BASE_URL_USER = import.meta.env.VITE_USER_BACKEND_URL;
const BASE_URL_ATTENDANCE = import.meta.env.VITE_ATTENDANCE_URL;

// Change this if your company's shift duration is different.
const SHIFT_HOURS = 9;
const SHIFT_DURATION = SHIFT_HOURS * 60 * 60 * 1000;

const getEmployeeId = (employee) =>
  String(
    employee?.employeeId ??
    employee?.employeeID ??
    employee?.empId ??
    employee?.id ??
    employee?.uid ??
    ""
  ).trim().toUpperCase();

// Consistent employee name formatting
const formatName = (name = "") => {
  return String(name)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/\b\p{L}/gu, (char) => char.toUpperCase());
};

// Parse API timestamps while preserving the original clock time.
// Example: 2026-12-09T09:30:00.000Z => 09:30 AM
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

const getToday = () => {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getRecordDate = (record) => {
  const value =
    record?.attendanceDate ||
    record?.date ||
    record?.punchIn ||
    record?.punchOut ||
    record?.updatedAt ||
    record?.createdAt;

  const date = parsePunchDate(value);

  if (!date) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const formatDuration = (milliseconds) => {
  if (milliseconds < 0) milliseconds = 0;

  const totalSeconds = Math.floor(milliseconds / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return `${String(hours).padStart(2, "0")}h ${String(minutes).padStart(2, "0")}m ${String(seconds).padStart(2, "0")}s`;
};

const getStatus = (record) => {
  if (!record) return "ABSENT";

  const status = String(record.status || "").trim().toUpperCase();

  if (status === "HALF_DAY") return "HALF_DAY";
  if (status === "FULL_DAY" || status === "PRESENT") return "FULL_DAY";
  if (status === "ABSENT") return "ABSENT";

  if (record.punchIn || record.punchInByAdmin) {
    return record.punchOut || record.punchOutByAdmin
      ? "FULL_DAY"
      : "IN Office";
  }

  return "ABSENT";
};

const getWorkingMilliseconds = (record, now) => {
  if (!record?.punchIn && !record?.punchInByAdmin) return 0;

  const punchIn = parsePunchDate(
    record.punchIn || record.punchInByAdmin
  );

  if (!punchIn) return 0;

  const punchOut = parsePunchDate(
    record.punchOut || record.punchOutByAdmin
  );

  const endTime = punchOut || now;

  return Math.max(0, endTime.getTime() - punchIn.getTime());
};

const OtherAdminAttendance = () => {
  const [attendanceData, setAttendanceData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Live clock: updates every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const fetchTodayAttendance = useCallback(async (showError = false) => {
    try {
      const [employeeResponse, attendanceResponse] = await Promise.all([
        axios.get(`${BASE_URL_USER}AuthController/GetAllEmployee`, {
          withCredentials: true,
        }),

        axios.get(`${BASE_URL_ATTENDANCE}api/punch/details`, {
          withCredentials: true,
        }),
      ]);

      console.log("EMPLOYEE API RESPONSE:", employeeResponse.data);
      console.log("ATTENDANCE API RESPONSE:", attendanceResponse.data);

      // Employee API returns records wrapped in { data: employee }
      const employeeRaw =
        employeeResponse?.data?.data ??
        employeeResponse?.data?.employees ??
        employeeResponse?.data;

      const employees = Array.isArray(employeeRaw)
        ? employeeRaw.map((item) => item?.data || item)
        : [];

      // Attendance API returns { success, data: [...] }
      const allRecords = Array.isArray(attendanceResponse?.data?.data)
        ? attendanceResponse.data.data
        : [];

      console.log("NORMALIZED EMPLOYEES:", employees);
      console.log("ALL ATTENDANCE RECORDS:", allRecords);

      const today = getToday();

      const todayRecords = allRecords.filter(
        (record) => getRecordDate(record) === today
      );

      console.log("TODAY ATTENDANCE RECORDS:", todayRecords);

      // Match employees and attendance using employeeId
      const tableData = employees.map((employee, index) => {
        const employeeId = getEmployeeId(employee);

        const attendance = todayRecords.find(
          (record) =>
            getEmployeeId(record) === employeeId
        );

        const punchIn = attendance?.punchIn || "";
        const punchOut =
          attendance?.punchOut ||
          attendance?.punchOutByAdmin ||
          "";

        const status = getStatus(attendance);

        const row = {
          key: employeeId || index,
          employeeId: employeeId || "-",
          employeeName: formatName(
            employee?.employeeName ||
            employee?.name ||
            employee?.fullName ||
            attendance?.employeeName ||
            "-"
          ),
          punchIn: punchIn ? formatTime(punchIn) : "-",
          punchOut: punchOut ? formatTime(punchOut) : "-",
          status,
          attendance,
        };

        console.log("EMPLOYEE MATCH:", {
          employeeId,
          employeeName: row.employeeName,
          attendance,
          row,
        });

        return row;
      });

      // Sort punched-in employees first
      tableData.sort((a, b) => {
        if (a.attendance && !b.attendance) return -1;
        if (!a.attendance && b.attendance) return 1;

        const aTime = parsePunchDate(a.attendance?.punchIn)?.getTime() || 0;
        const bTime = parsePunchDate(b.attendance?.punchIn)?.getTime() || 0;

        return aTime - bTime;
      });

      console.log("FINAL TABLE DATA:", tableData);

      setAttendanceData(tableData);
      setLastUpdated(new Date());
    } catch (error) {
      console.error(
        "ATTENDANCE FETCH ERROR:",
        error?.response?.data || error
      );

      if (showError) {
        toast.error(
          error?.response?.data?.message ||
          "Unable to load today's attendance"
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // API refresh every 30 seconds
  useEffect(() => {
    fetchTodayAttendance(true);

    const interval = setInterval(() => {
      fetchTodayAttendance(false);
    }, 30000);

    return () => clearInterval(interval);
  }, [fetchTodayAttendance]);

  const columns = [
    {
      title: "Emp ID",
      dataIndex: "employeeId",
      key: "employeeId",
      width: 130,
    },
    {
      title: "Employee Name",
      dataIndex: "employeeName",
      key: "employeeName",
      width: 250,
    },
    {
      title: "Punch In",
      dataIndex: "punchIn",
      key: "punchIn",
      width: 130,
    },
    {
      title: "Punch Out",
      dataIndex: "punchOut",
      key: "punchOut",
      width: 130,
    },
    {
      title: "Working Time",
      key: "workingTime",
      width: 180,
      render: (_, record) => {
        if (!record.attendance) return "-";

        const duration = getWorkingMilliseconds(
          record.attendance,
          currentTime
        );

        return (
          <span className="working-time">
            {formatDuration(duration)}
          </span>
        );
      },
    },
    {
      title: "Remaining Time",
      key: "remainingTime",
      width: 190,
      render: (_, record) => {
        if (!record.attendance || record.status === "ABSENT") return "-";

        const duration = getWorkingMilliseconds(
          record.attendance,
          currentTime
        );

        const remaining = Math.max(0, SHIFT_DURATION - duration);

        if (remaining === 0) {
          return (
            <Tag color="green">Shift Completed</Tag>
          );
        }

        return (
          <span className="remaining-time">
            {formatDuration(remaining)}
          </span>
        );
      },
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      width: 130,
      render: (status) => {
        const colors = {
          FULL_DAY: "green",
          HALF_DAY: "orange",
          "IN Office": "blue",
          ABSENT: "red",
        };

        return (
          <Tag color={colors[status] || "default"}>
            {status}
          </Tag>
        );
      },
    },
  ];

  return (
    <MainPanel
      title="Today's Attendance"
      breadcrumbs={[{ label: "Today's Attendance" }]}
    >
      <div className="other-admin-attendance">
        <div className="other-admin-attendance-header">
          <div>
            <h2>Today's Employee Attendance</h2>
            <p>Attendance details for all employees.</p>
          </div>

          <div className="attendance-refresh-info">
            <span className="refresh-dot"></span>
            Auto refresh: 30 seconds
          </div>
        </div>

        <div className="attendance-table-wrapper">
          <Table
            columns={columns}
            dataSource={attendanceData}
            loading={loading}
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              pageSizeOptions: ["10", "20", "50", "100"],
              showTotal: (total) => `Total ${total} employees`,
            }}
            scroll={{ x: 1100 }}
            locale={{
              emptyText: "No employee records found",
            }}
          />
        </div>

        <div className="attendance-last-updated">
          Last updated:{" "}
          {lastUpdated
            ? lastUpdated.toLocaleTimeString("en-IN")
            : "Loading..."}
        </div>
      </div>
    </MainPanel>
  );
};

export default OtherAdminAttendance;
