import { useContext, useEffect, useState, useRef } from "react";
import MainPanel from "../../comp/MainPanel/MainPanel";
import BirthdayPopup from "../../comp/BirthdayPopup/BirthdayPopup";
import "./Empdashboard.scss";
import Calender from "../../comp/Calender/Calender";
import { UserContext } from "../../../Context";
import axios from "axios";
import { FaQuoteLeft } from "react-icons/fa";
import { FaUsersLine } from "react-icons/fa6";
import { HiUsers } from "react-icons/hi2";
import { FaUsersSlash } from "react-icons/fa6";
import { PiUserSwitchFill } from "react-icons/pi";
import { Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import PunchOutPopup from "../../comp/PunchOutPopup/PunchOutPopup";
import { LuListChecks } from "react-icons/lu";
import { LuUsers } from "react-icons/lu";
import { Table, Tag } from "antd";
import { FaCalendarAlt } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import { LuBell, LuCheck } from "react-icons/lu";
import { LuCake, LuSend } from "react-icons/lu";
import { toast } from "react-toastify";
const BASE_URL2 = import.meta.env.VITE_ATTENDANCE_URL;
const BASE_URL1 = import.meta.env.VITE_SALARY_BACKEND_URL;
const BASE_URL_USER = import.meta.env.VITE_USER_BACKEND_URL;
const EmployeeDash = () => {
  // Name Foramtor 
  const formatName = (name = "") => {
    return String(name)
      .toLowerCase()
      .trim()
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };
  const { user } = useContext(UserContext);
  const navigate = useNavigate();
  const quotes = [
    "Great teams build great organizations.",
    "Success is the result of teamwork and dedication.",
    "Coming together is a beginning, staying together is progress, working together is success.",
    "A great employee is not just an asset, but the strength of an organization.",
    "Alone we can do so little; together we can do so much.",
    "The strength of the team is each individual member. The strength of each member is the team.",
    "People are the heart of every successful organization.",
    "Leadership is about making others better as a result of your presence.",
    "Teamwork makes the dream work.",
    "Great things in business are never done by one person. They are done by a team.",
    "A motivated team can achieve extraordinary results.",
    "The best investment an organization can make is in its people.",
    "When people work together, incredible things happen.",
    "Strong teams create strong organizations.",
    "Success grows when people grow together.",
  ];
  const recentEmployeeColumns = [
    {
      title: "Employee ID",
      dataIndex: "employeeId",
      key: "employeeId",
      width: 110,
    },

    {
      title: "Employee Name",
      dataIndex: "employeeName",
      key: "employeeName",
      width: 170,

      render: (name) => (
        <span className="employee-name-text">{name || "N/A"}</span>
      ),
    },

    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      width: 110,

      render: (status) => {
        const normalizedStatus = String(status || "")
          .trim()
          .toLowerCase()
          .replace(/[-_]/g, " ");

        let color = "default";

        // GREEN
        if (
          normalizedStatus === "in office" ||
          normalizedStatus === "inprogress" ||
          normalizedStatus === "in progress" ||
          normalizedStatus === "present"
        ) {
          color = "success";
        }

        // RED
        else if (normalizedStatus === "absent") {
          color = "error";
        }

        // ORANGE
        else if (
          normalizedStatus === "half day" ||
          normalizedStatus === "halfday"
        ) {
          color = "warning";

        }

        return <Tag color={color}>{status || "N/A"}</Tag>;
      },
    },
  ];
  const [quote] = useState(() => {
    const randomIndex = Math.floor(Math.random() * quotes.length);
    return quotes[randomIndex];
  });
  const [currentTime, setCurrentTime] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);
  const seconds = currentTime.getSeconds();
  const minutes = currentTime.getMinutes();
  const hours = currentTime.getHours();

  const secondAngle = seconds * 6;
  const minuteAngle = minutes * 6 + seconds * 0.1;
  const hourAngle = (hours % 12) * 30 + minutes * 0.5;
  const [today, setToday] = useState({
    totalEmployees: 0,
    present: 0,
    absent: 0,
    halfday: 0,
  });
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [punchInTime, setPunchInTime] = useState(null);
  const [punchOutTime, setPunchOutTime] = useState(null);
  const [punchingIn, setPunchingIn] = useState(false);
  const [punchingOut, setPunchingOut] = useState(false);
  const [showPunchOutPopup, setShowPunchOutPopup] = useState(false);
  const [punchOutSummary, setPunchOutSummary] = useState({
    punchInTime: null,
    punchOutTime: null,
    attendanceStatus: "Pending",
    workingDuration: "--",
  });
  const remainingTimerRef = useRef(null);
  const remainingSecondsRef = useRef(0);
  const remainingEndTimeRef = useRef(null);
  const isRefreshingRef = useRef(false);

  // Set a new countdown based on the latest remaining seconds from the API.
  const updateRemainingSeconds = (seconds) => {
    const value = Math.max(0, Number(seconds) || 0);

    remainingSecondsRef.current = value;
    remainingEndTimeRef.current = value > 0 ? Date.now() + value * 1000 : null;
    setRemainingSeconds(value);
  };
  //to get employee id
  const getEmployeeWorkSession = async () => {
    try {
      const employeeId = user?.employeeId;

      if (!employeeId) {
        console.log("Employee ID not available");
        return;
      }

      const response = await axios.get(
        `${BASE_URL2}api/punch/employee/${employeeId}`,
        {
          withCredentials: true,
        },
      );

      console.log("EMPLOYEE WORK SESSION:", response.data);

      const employeeData = response?.data?.data;

      if (!employeeData) {
        updateRemainingSeconds(0);
        setPunchInTime(null);
        setPunchOutTime(null);
        return {
          punchInTime: null,
          punchOutTime: null,
          remainingSeconds: 0,
        };
      }

      // =========================
      // PUNCH IN TIME
      // =========================

      setPunchInTime(employeeData?.punchIn || null);
      setPunchOutTime(employeeData?.punchOut || null);
      // =========================
      // REMAINING TIME
      // =========================
      const hours = Number(employeeData?.remainingTime?.hours || 0);

      const minutes = Number(employeeData?.remainingTime?.minutes || 0);

      const seconds = Number(employeeData?.remainingTime?.seconds || 0);

      const totalSeconds = hours * 60 * 60 + minutes * 60 + seconds;

      updateRemainingSeconds(totalSeconds);

      return {
        punchInTime: employeeData?.punchIn || null,
        punchOutTime: employeeData?.punchOut || null,
        remainingSeconds: totalSeconds,
      };
    } catch (error) {
      console.error("Employee Work Session Error:", error);

      updateRemainingSeconds(0);
      setPunchInTime(null);
      setPunchOutTime(null);
      return null;
    }
  };

  const handlePunchIn = async () => {
    const employeeId = user?.employeeId;

    if (!employeeId) {
      toast.error("Employee ID not found");
      return;
    }

    if (punchingIn) return;

    try {
      setPunchingIn(true);

      const employeeDesignation =
        user?.employeeDesignation ||
        user?.designation ||
        user?.employeeDesignationName ||
        user?.jobTitle ||
        "";

      if (!employeeDesignation.trim()) {
        toast.error("Employee designation not found");
        return;
      }

      const response = await axios.post(
        `${BASE_URL2}api/punch/in/${employeeId}/false`,
        {
          employeeName: formatName(user?.employeeName || ""),
          employeeDesignation,
        },
        {
          withCredentials: true,
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      console.log("PUNCH IN RESPONSE:", response.data);

      if (response.status === 200) {
        toast.success(response?.data?.message || "Punch In Successful!", {
          position: "top-right",
          autoClose: 3000,
        });

        // Get latest punch-in + remaining time
        const punchDetails = await getEmployeeWorkSession();

        if (punchDetails) {
          window.dispatchEvent(
            new CustomEvent("punchUpdated", {
              detail: {
                employeeId,
                action: "punchIn",
                ...punchDetails,
              },
            }),
          );
        }

        // Refresh attendance
        await getEmployeeData();
        await getTodaydata();
        await fetchAttendance();
      }
    } catch (error) {
      console.error("PUNCH IN ERROR:", error);
      console.error("STATUS:", error?.response?.status);
      console.error("RESPONSE:", error?.response?.data);

      toast.error(
        error?.response?.data?.message ||
        "Unable to punch in. Please try again.",
        {
          position: "top-right",
          autoClose: 3000,
        },
      );
    } finally {
      setPunchingIn(false);
    }
  };

  useEffect(() => {
    if (user?.employeeId) {
      getEmployeeWorkSession();
    } else {
      updateRemainingSeconds(0);
      setPunchInTime(null);
      setPunchOutTime(null);
    }
  }, [user?.employeeId]);

  // Keep the countdown aligned with real elapsed time, even if the browser
  // throttles intervals while the tab is in the background.
  useEffect(() => {
    remainingTimerRef.current = setInterval(() => {
      if (!remainingEndTimeRef.current) return;

      const nextSeconds = Math.max(
        0,
        Math.ceil((remainingEndTimeRef.current - Date.now()) / 1000),
      );

      remainingSecondsRef.current = nextSeconds;
      setRemainingSeconds(nextSeconds);

      if (nextSeconds === 0) {
        remainingEndTimeRef.current = null;
      }
    }, 1000);

    return () => {
      if (remainingTimerRef.current) {
        clearInterval(remainingTimerRef.current);
        remainingTimerRef.current = null;
      }
    };
  }, []);

  const formatRemainingTime = (totalSeconds) => {
    const hours = Math.floor(totalSeconds / 3600);

    const minutes = Math.floor((totalSeconds % 3600) / 60);

    const seconds = totalSeconds % 60;

    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
      2,
      "0",
    )}:${String(seconds).padStart(2, "0")}`;
  };
  const remainingTimeText = formatRemainingTime(remainingSeconds);
const calculateWorkingDuration = (punchIn, punchOut) => {
  if (!punchIn || !punchOut) return "--";

  const start = new Date(punchIn);
  const end = new Date(punchOut);

  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return "--";
  }

  const difference = Math.max(0, end.getTime() - start.getTime());

  const totalMinutes = Math.floor(difference / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return `${hours} hours ${minutes} minutes`;
};

const handlePunchOut = async () => {
  const employeeId = user?.employeeId;

  if (!employeeId) {
    toast.error("Employee ID not found");
    return;
  }

  if (punchingOut) return;

  try {
    setPunchingOut(true);

    const response = await axios.get(
      `${BASE_URL2}api/punch/OUT/${employeeId}/false`,
      {
        withCredentials: true,
      }
    );

    console.log("PUNCH OUT RESPONSE:", response.data);

    if (response.status === 200) {
      updateRemainingSeconds(0);

      toast.success(
        response?.data?.message || "Punch Out Successful!",
        {
          position: "top-right",
          autoClose: 3000,
        }
      );

      // Get updated punch-in and punch-out details
      const punchDetails = await getEmployeeWorkSession();

      if (punchDetails) {
        window.dispatchEvent(
          new CustomEvent("punchUpdated", {
            detail: {
              employeeId,
              action: "punchOut",
              ...punchDetails,
            },
          })
        );
      }

      // Refresh attendance and get current employee status
      const currentEmployeeAttendance = await getEmployeeData();

      // Refresh dashboard summary
      await getTodaydata();

      // Refresh employee attendance calendar
      await fetchAttendance();

      // Get actual punch times
      const finalPunchInTime =
        punchDetails?.punchInTime || punchInTime;

      const finalPunchOutTime =
        punchDetails?.punchOutTime ||
        new Date().toISOString();

      // Calculate total working duration
      const totalDuration = calculateWorkingDuration(
        finalPunchInTime,
        finalPunchOutTime
      );

      // Get attendance status from API
      const finalAttendanceStatus =
        currentEmployeeAttendance?.status || "Pending";

      // Prepare popup data
      setPunchOutSummary({
        punchInTime: finalPunchInTime,
        punchOutTime: finalPunchOutTime,
        attendanceStatus: finalAttendanceStatus,
        workingDuration: totalDuration,
      });

      // Open thank-you popup
      setShowPunchOutPopup(true);
    }
  } catch (error) {
    console.error("PUNCH OUT ERROR:", error);
    console.error("STATUS:", error?.response?.status);
    console.error("RESPONSE:", error?.response?.data);

    toast.error(
      error?.response?.data?.message ||
        "Unable to punch out. Please try again.",
      {
        position: "top-right",
        autoClose: 3000,
      }
    );
  } finally {
    setPunchingOut(false);
  }
};


  const confirmPunchOut = () => {
    toast(
      ({ closeToast }) => (
        <div className="punch-confirm-toast">
          <div className="punch-confirm-content">
            <h4>Confirm Punch Out</h4>

            <p>Are you sure you want to end your working day?</p>
          </div>

          <div className="punch-confirm-buttons">
            <button
              type="button"
              className="punch-cancel-btn"
              onClick={() => {
                closeToast();
              }}
            >
              Cancel
            </button>

            <button
              type="button"
              className="punch-ok-btn"
              onClick={() => {
                closeToast();
                handlePunchOut();
              }}
            >
              OK
            </button>
          </div>
        </div>
      ),
      {
        position: "top-center",
        autoClose: false,
        closeOnClick: false,
        closeButton: false,
        draggable: false,
      },
    );
  };

  const getTodaydata = async () => {
    try {
      const [employeeResponse, attendanceResponse] = await Promise.all([
        axios.get(`${BASE_URL_USER}AuthController/GetAllEmployee`, {
          withCredentials: true,
        }),
        axios.get(`${BASE_URL2}api/punch/details`, {
          withCredentials: true,
        }),
      ]);

      const employees = Array.isArray(employeeResponse?.data)
        ? employeeResponse.data
        : Array.isArray(employeeResponse?.data?.data)
          ? employeeResponse.data.data
          : [];

      const attendance = Array.isArray(attendanceResponse?.data?.data)
        ? attendanceResponse.data.data
        : [];

      const totalEmployees = employees.length;

      // SAME LOGIC AS ADMIN DASHBOARD
      const presentEmployees = attendance.filter((item) => {
        const status = String(item?.status || "")
          .trim()
          .toUpperCase();

        return (
          Boolean(item?.punchIn) ||
          Boolean(item?.punchInByAdmin) ||
          status === "FULL_DAY" ||
          status === "PRESENT" ||
          status === "HALF_DAY"
        );
      }).length;

      // SAME LOGIC AS ADMIN DASHBOARD
      const halfDayEmployees = attendance.filter((item) => {
        return String(item?.status || "")
          .trim()
          .toUpperCase() === "HALF_DAY";
      }).length;

      const absentEmployees = Math.max(
        0,
        totalEmployees - presentEmployees,
      );

      setToday({
        totalEmployees,
        "In-office": presentEmployees,
        absent: absentEmployees,
        halfday: halfDayEmployees,
      });

      console.log("EMPLOYEE DASHBOARD DATA:", {
        totalEmployees,
        "In-office": presentEmployees,
        absent: absentEmployees,
        halfday: halfDayEmployees,
      });
    } catch (error) {
      console.error(
        "Dashboard Attendance Error:",
        error?.response?.data || error,
      );
    }
  };
  const dashboardCards = [
    {
      id: 1,
      title: "Total Employees",
      value: today?.totalEmployees || 0,
      icon: <FaUsersLine />,
      iconColor: "#2563eb",
      iconBg: "#eff6ff",
    },
    {
      id: 2,
      title: "Present Today",
      value: today?.["In-office"] || 0,
      icon: <HiUsers />,
      iconColor: "#16a34a",
      iconBg: "#f0fdf4",
    },
    {
      id: 3,
      title: "Absent Today",
      value: today?.absent || 0,
      icon: <FaUsersSlash />,
      iconColor: "#dc2626",
      iconBg: "#fef2f2",
    },
    {
      id: 4,
      title: "Half Day Exists",
      value: today?.halfday || 0,
      icon: <PiUserSwitchFill />,
      iconColor: "#f59e0b",
      iconBg: "#fffbeb",
    },
  ];

  // api integration with TODAY ATTENDANCE box
  const [loader, setLoader] = useState(false);
  const [data, setData] = useState([]);
  const getEmployeeData = async () => {
    try {
      setLoader(true);
      const response = await axios.get(`${BASE_URL2}api/punch/details`);
      const attendanceRecords = Array.isArray(response?.data?.data)
  ? response.data.data
  : [];

const currentEmployeeAttendance = attendanceRecords.find(
  (item) =>
    String(item?.employeeId) === String(user?.employeeId)
);

      const tableData =
        attendanceRecords
          ?.sort(
            (a, b) => new Date(a?.punchIn || 0) - new Date(b?.punchIn || 0),
          )
          .map((item, index) => ({
            key: item?.employeeId || index,
            employeeId: item?.employeeId || "",
            employeeName: formatName(item?.employeeName?.toUpperCase() || ""),
            punchIn: item?.punchInByAdmin
              ? "Punch In From Admin"
              : item?.punchIn
                ? item.punchIn.split("T")[1]?.replace("Z", "").slice(0, 8)
                : "",
            punchOut: item?.punchOutByAdmin
              ? "Punch Out From Admin"
              : item?.punchOut
                ? item.punchOut.split("T")[1]?.replace("Z", "").slice(0, 8)
                : "",
            status: item?.status || "In-office",
          })) || [];

      setData(tableData);
      console.log("TODAY ATTENDANCE:", tableData);
      return currentEmployeeAttendance || null;
    } catch (error) {
      console.error("Attendance API Error:", error);
      toast.error(
        error?.response?.data?.message || "Unable to load attendance",
      );
      setData([]);
    } finally {
      setLoader(false);
    }
  };

  const [leaveRecords, setLeaveRecords] = useState([]);
  const [leaveLoader, setLeaveLoader] = useState(false);

  const getAllLeaveRecords = async () => {
    try {
      setLeaveLoader(true);
      const employeeId = user?.employeeId;
      if (!employeeId) {
        console.error("Employee ID not found from user data");
        setLeaveRecords([]);
        return;
      }
      console.log("Leave Employee ID:", employeeId);

      const response = await axios.get(
        `${BASE_URL1}employee/getLeaveRecordbyEmployeeId`,
        {
          params: {
            employeeId: employeeId,
          },
          withCredentials: true,
        },
      );
      console.log("Leave API Response:", response.data);

      const record = response?.data?.data;

      if (record) {
        setLeaveRecords([record]);
      } else {
        setLeaveRecords([]);
      }
    } catch (error) {
      console.error("Leave API Error:", error);
      setLeaveRecords([]);
    } finally {
      setLeaveLoader(false);
    }
  };

  const totalPaidLeaves = leaveRecords.reduce(
    (total, employee) => total + Number(employee?.paidLeaves || 0),
    0,
  );
  const totalUsedLeaves = leaveRecords.reduce(
    (total, employee) => total + Number(employee?.usedLeaves || 0),
    0,
  );
  const totalRemainingLeaves = leaveRecords.reduce(
    (total, employee) => total + Number(employee?.remainingLeaves || 0),
    0,
  );
  const leaveData = [
    {
      name: "Remaining",
      value: totalRemainingLeaves,
      color: "#ffc52b",
    },
    {
      name: "Paid Leaves",
      value: totalPaidLeaves,
      color: "#42cfa5",
    },
    {
      name: "Leaves Taken",
      value: totalUsedLeaves,
      color: "#ff424c",
    },
  ];
  const [notifications, setNotifications] = useState([]);
  const [notificationLoader, setNotificationLoader] = useState(false);
  const [notificationCount, setNotificationCount] = useState(0);
  const [notificationCountLoader, setNotificationCountLoader] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState([]);
  const [showUnread, setShowUnread] = useState(false);

  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [showBirthdayPopup, setShowBirthdayPopup] = useState(false);
  const [birthdayNotification, setBirthdayNotification] = useState(null);
  const displayedNotifications = showUnread
    ? unreadNotifications
    : notifications;

  const stripHtml = (html = "") => {
    const temp = document.createElement("div");
    temp.innerHTML = html;
    return temp.textContent || temp.innerText || "";
  };

  const getNotificationPreview = (message = "") => {
    const plainText = stripHtml(message).replace(/\s+/g, " ").trim();

    return plainText.length > 80
      ? `${plainText.substring(0, 80)}...`
      : plainText;
  };

  const isBirthdayNotification = (notification) => {
    const title = String(notification?.title || "").toLowerCase();
    const message = String(notification?.message || "").toLowerCase();

    return (
      title.includes("happy birthday") || message.includes("happy birthday")
    );
  };
  const getNotificationType = (notification) => {
    return String(
      notification?.type ||
      notification?.notificationType ||
      notification?.category ||
      notification?.module ||
      "",
    )
      .trim()
      .toUpperCase();
  };

  const handleNotificationDetails = (notification) => {
    if (!notification) return;

    const type = getNotificationType(notification);

    if (notification?.redirectUrl) {
      setShowNotificationModal(false);
      navigate(notification.redirectUrl);
      return;
    }

    if (notification?.url) {
      setShowNotificationModal(false);
      navigate(notification.url);
      return;
    }

    switch (type) {
      case "BIRTHDAY":
      case "BIRTHDAY_WISH":
      case "BIRTHDAY_NOTIFICATION":
        setShowNotificationModal(false);
        return;

      case "LEAVE":
      case "LEAVE_APPLICATION":
      case "LEAVE_NOTIFICATION":
        setShowNotificationModal(false);
        navigate("/empLeaveManagement");
        return;

      case "ATTENDANCE":
      case "ATTENDANCE_NOTIFICATION":
        setShowNotificationModal(false);
        navigate("/empAttendance");
        return;

      case "TASK":
      case "CRM":
      case "CRM_TASK":
        setShowNotificationModal(false);
        window.open(
          "https://newcrm.diwise.in/",
          "_blank",
          "noopener,noreferrer",
        );
        return;

      case "PROFILE":
      case "PROFILE_UPDATE":
        setShowNotificationModal(false);
        navigate(`/profile/${user?.employeeId}`);
        return;

      default:
        toast.info("No details page is available for this notification.");
    }
  };

  const handleNotificationClick = async (notification) => {
    // Open popup
    setSelectedNotification(notification);
    setShowNotificationModal(true);

    if (!notification?.isRead) {
      await markNotificationAsRead(notification.id);
    }
    setShowUnread(false);
  };

const getNotifications = async (showBirthday = true, silent = false) => {
  try {
    if (!silent) {
      setNotificationLoader(true);
    }

    const response = await axios.get(
      `${BASE_URL_USER}Notification/getMyNotifications`,
      {
        withCredentials: true,
      }
    );

    const notificationData = Array.isArray(response.data)
      ? response.data.map((item) => item?.data).filter(Boolean)
      : [];

    setNotifications(notificationData);

    const birthdayNotificationData = notificationData.find(
      (notification) =>
        !notification?.isRead &&
        isBirthdayNotification(notification)
    );

    // Only show the birthday popup during normal loading,
    // not during automatic background refresh.
    if (showBirthday && birthdayNotificationData) {
      setBirthdayNotification(birthdayNotificationData);
      setShowBirthdayPopup(true);
    }

  } catch (error) {
    console.error("Notification API Error:", error);
  } finally {
    if (!silent) {
      setNotificationLoader(false);
    }
  }
};

  const getNotificationCount = async () => {
    try {
      setNotificationCountLoader(true);

      const response = await axios.get(
        `${BASE_URL_USER}Notification/my/UnreadCount`,
        {
          withCredentials: true,
        },
      );

      console.log("NOTIFICATION COUNT:", response.data);

      setNotificationCount(Number(response?.data) || 0);
    } catch (error) {
      console.error("Notification Count API Error:", error);
      setNotificationCount(0);
    } finally {
      setNotificationCountLoader(false);
    }
  };

  //load unread all notification

  const getUnreadNotifications = async () => {
    try {
      setNotificationLoader(true);

      const response = await axios.get(
        `${BASE_URL_USER}Notification/my/UnreadNotifications`,
        {
          withCredentials: true,
        },
      );

      console.log("UNREAD NOTIFICATIONS API RESPONSE:", response.data);

      const notificationData = Array.isArray(response.data)
        ? response.data.map((item) => item?.data).filter(Boolean)
        : [];

      console.log("UNREAD NOTIFICATION DATA:", notificationData);

      setUnreadNotifications(notificationData);
      setShowUnread(true);
    } catch (error) {
      console.error("Unread Notification API Error:", error);
      console.error("Status:", error?.response?.status);
      console.error("Response:", error?.response?.data);

      setUnreadNotifications([]);
    } finally {
      setNotificationLoader(false);
    }
  };
  const handleBirthdayPopupClose = async () => {
    if (birthdayNotification?.id) {
      await markNotificationAsRead(birthdayNotification.id);
    }

    setShowBirthdayPopup(false);
    setBirthdayNotification(null);
  };

  const markNotificationAsRead = async (notificationId) => {
    try {
      await axios.put(
        `${BASE_URL_USER}Notification/${notificationId}/markAsRead`,
        {},
        {
          withCredentials: true,
        },
      );

      console.log("Notification marked as read:", notificationId);

      // Remove from unread notifications
      setUnreadNotifications((prev) =>
        prev.filter((notification) => notification.id !== notificationId),
      );

      // Update notification in all notifications
      setNotifications((prev) =>
        prev.map((notification) =>
          notification.id === notificationId
            ? { ...notification, isRead: true }
            : notification,
        ),
      );

      // Decrease unread count
      setNotificationCount((prev) => Math.max(0, prev - 1));
    } catch (error) {
      console.error("Mark Notification Read API Error:", error);
    }
  };

  const [attendanceData, setAttendanceData] = useState([]);

  const fetchAttendance = async () => {
    try {
      const employeeId = user?.employeeId;

      if (!employeeId) {
        console.error("Employee ID not found from user data");
        setAttendanceData([]);
        return;
      }

      console.log("Attendance Employee ID:", employeeId);
      console.log(
        "Attendance URL:",
        `${BASE_URL2}api/punch/attendance/${employeeId}`,
      );

      const response = await axios.post(
        `${BASE_URL2}api/punch/attendance/${employeeId}`,
        {},
        {
          withCredentials: true,
        },
      );

      console.log("Attendance API Response:", response.data);

      if (response.data?.success) {
        setAttendanceData(response.data.data || []);
      }
    } catch (error) {
      console.error("Attendance API Error:", error);
      console.error("Status:", error?.response?.status);
      console.error("Response:", error?.response?.data);

      setAttendanceData([]);
    }
  };
  // ======================================
// AUTOMATIC DASHBOARD REFRESH FUNCTION
// ======================================

const refreshDashboardData = async () => {
  if (!user?.employeeId || isRefreshingRef.current) {
    return;
  }

  try {
    isRefreshingRef.current = true;

    console.log("Dashboard auto refresh started...");

    await Promise.allSettled([
      // Refresh remaining working time and punch details
      getEmployeeWorkSession(),

      // Refresh today's attendance table
      getEmployeeData(),

      // Refresh attendance summary cards
      getTodaydata(),

      // Refresh notifications without reopening birthday popup
      getNotifications(false, true),

      // Refresh unread notification count
      getNotificationCount(),

      // Refresh attendance calendar
      fetchAttendance(),
    ]);

    console.log("Dashboard auto refresh completed.");

  } catch (error) {
    console.error("Dashboard refresh error:", error);
  } finally {
    isRefreshingRef.current = false;
  }
};

  const [crmEntries, setCrmEntries] = useState([]);
  const [crmLoading, setCrmLoading] = useState(false);

  const fetchRecentCrmEntries = async () => {
    try {
      const employeeId = user?.employeeId;

      if (!employeeId) {
        console.error("Employee ID not found");
        setCrmEntries([]);
        return;
      }

      setCrmLoading(true);

      const response = await axios.get(
        `https://internaltomcat.diwise.in/Pandoza_Admin/Team/getTaskByEmployeeId?employeeId=${employeeId}`,
      );

      console.log("TASK API RESPONSE:", response.data);

      let data = [];

      if (Array.isArray(response.data)) {
        data = response.data;
      } else if (Array.isArray(response.data?.data)) {
        data = response.data.data;
      } else if (Array.isArray(response.data?.data?.content)) {
        data = response.data.data.content;
      }

      console.log("TASK DATA:", data);

      // Sort latest entries first
      const sortedData = [...data].sort(
        (a, b) =>
          new Date(
            b.entryDate ||
            b.entry_date ||
            b.startingDate ||
            b.starting_date ||
            0,
          ) -
          new Date(
            a.entryDate ||
            a.entry_date ||
            a.startingDate ||
            a.starting_date ||
            0,
          ),
      );

      // Show only latest 5
      setCrmEntries(sortedData.slice(0, 6));
    } catch (error) {
      console.error("Task API Error:", error);
      console.error("Task API Error Response:", error?.response?.data);

      setCrmEntries([]);
    } finally {
      setCrmLoading(false);
    }
  };

  const [birthdayEmployees, setBirthdayEmployees] = useState([]);
  const [birthdayLoader, setBirthdayLoader] = useState(false);

  const getBirthdayEmployees = async () => {
    try {
      setBirthdayLoader(true);

      const currentMonth = new Date().toLocaleString("en-US", {
        month: "short",
      });

      const response = await axios.get(
        `${import.meta.env.VITE_USER_BACKEND_URL}AuthController/birthdays`,
        {
          params: {
            month: currentMonth,
          },
          withCredentials: true,
        },
      );
      console.log("Birthday API Response:", response.data);

      const birthdayData = response?.data?.data || [];

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const formattedBirthdays = birthdayData
        .filter((employee) => {
          if (!employee.date) return false;

          const [day, monthText] = employee.date.split(" ");

          const monthIndex = [
            "jan",
            "feb",
            "mar",
            "apr",
            "may",
            "jun",
            "jul",
            "aug",
            "sep",
            "oct",
            "nov",
            "dec",
          ].indexOf(monthText.toLowerCase());

          if (monthIndex === -1) return false;

          // Use current year, not birth year
          const birthdayDate = new Date(
            today.getFullYear(),
            monthIndex,
            Number(day)
          );

          birthdayDate.setHours(0, 0, 0, 0);

          // Only today's and future birthdays
          return birthdayDate >= today;
        })
        .map((employee) => {
          const [day, monthText] = employee.date.split(" ");

          return {
            id: employee.uid,
            name: formatName(employee.employeeName || "Unknown"),
            birthday: `${day} ${monthText.substring(0, 3)}`,
            designation: employee.designation || "Employee",
          };
        });

      setBirthdayEmployees(formattedBirthdays);
    } catch (error) {
      console.error("Birthday API Error:", error);
      setBirthdayEmployees([]);
    } finally {
      setBirthdayLoader(false);
    }
  };
// ======================================
// AUTO REFRESH EVERY 30 SECONDS
// ======================================

useEffect(() => {
  if (!user?.employeeId) return;

  const refreshInterval = setInterval(() => {
    refreshDashboardData();
  }, 30000);

  return () => {
    clearInterval(refreshInterval);
  };
}, [user?.employeeId]);
  useEffect(() => {
    getEmployeeData();
    getTodaydata();
    getNotifications();
    getNotificationCount();
    getBirthdayEmployees();
  }, []);

  useEffect(() => {
    getAllLeaveRecords();
  }, [user]);
  useEffect(() => {
    if (user?.employeeId) {
      fetchAttendance();
    }
  }, [user?.employeeId]);
  useEffect(() => {
    if (user?.employeeId) {
      fetchRecentCrmEntries();
    }
  }, [user?.employeeId]);

  // =========================
  // SYNC PUNCH STATE FROM MAIN PANEL
  // =========================
  useEffect(() => {
    const handlePunchUpdated = async (event) => {
      const detail = event?.detail || {};

      // Ignore events explicitly meant for another employee. Some callers may
      // not include employeeId, so in that case sync from the logged-in user API.
      if (detail.employeeId && String(detail.employeeId) !== String(user?.employeeId)) return;
      if (!user?.employeeId) return;

      const hasValidRemainingSeconds =
        detail.remainingSeconds !== undefined &&
        detail.remainingSeconds !== null &&
        Number.isFinite(Number(detail.remainingSeconds));

      if (hasValidRemainingSeconds) {
        if (Object.prototype.hasOwnProperty.call(detail, "punchInTime")) {
          setPunchInTime(detail.punchInTime || null);
        }
        if (Object.prototype.hasOwnProperty.call(detail, "punchOutTime")) {
          setPunchOutTime(detail.punchOutTime || null);
        }
        updateRemainingSeconds(detail.remainingSeconds);
      } else {
        // MainPanel may dispatch only the punch action without countdown data.
        // Fetch the authoritative session instead of resetting the timer to 0.
        await getEmployeeWorkSession();
      }

      await Promise.all([
        getEmployeeData(),
        getTodaydata(),
        fetchAttendance(),
      ]);
    };

    window.addEventListener("punchUpdated", handlePunchUpdated);

    return () => {
      window.removeEventListener("punchUpdated", handlePunchUpdated);
    };
  }, [user?.employeeId]);

  return (
    <>
      <MainPanel
        title="Employee Dashboard"
        breadcrumbs={[
          { label: "Dashboard", link: "/Empdashboard" },
          { label: "Employee Dashboard" },
        ]}
      >
        <div className="employeedash-parent">
          <div className="left-side">
            {/* Welcome + Quote */}
            <div className="box1">
              <div className="welcome-text">
                <h2>Hello, {formatName(user?.employeeName || "Employee")}! 👋</h2>

                <span>
                  Here's what's happening with your organization today.
                </span>
              </div>

              <div className="quote">
                <div className="quote-icon">
                  <FaQuoteLeft />
                </div>

                <div className="quote-text">
                  <p>{quote}</p>
                </div>
              </div>
            </div>

            {/* card for starting  */}
            <div className="box2">
              {dashboardCards.map((card) => (
                <div
                  className="card"
                  key={card.id}
                  onClick={() => {
                    if (card.id === 1) {
                      navigate("/empAttendance?filter=all");
                    } else if (card.id === 2) {
                      navigate("/empAttendance?filter=present");
                    } else if (card.id === 3) {
                      navigate("/empAttendance?filter=absent");
                    }
                  }}
                >
                  <div
                    className="card-icon"
                    style={{
                      color: card.iconColor,
                      backgroundColor: card.iconBg,
                    }}
                  >
                    {card.icon}
                  </div>

                  <div className="card-content">
                    <div className="card-title">{card.title}</div>

                    <p>{card.value}</p>
                  </div>
                </div>
              ))}
            </div>
            {/* // Attendence */}
            <div className="box3">
              <div className="box3-left">
                <div className="box4-heading">
                  <div className="heading-title">
                    <LuUsers />
                    <span>Today's Attendance</span>
                  </div>

                  <Link to="/empAttendance" className="view-all">
                    View All →
                  </Link>
                </div>

                <div className="employee-table">
                  <Table
                    columns={recentEmployeeColumns}
                    dataSource={data}
                    loading={loader}
                    rowKey="key"
                    bordered={false}
                    size="small"
                    rowClassName={(_, index) =>
                      index % 2 === 0 ? "table-row-light" : "table-row-dark"
                    }
                    pagination={{
                      pageSize: 5,
                      showSizeChanger: false,
                      showQuickJumper: false,
                      position: ["bottomRight"],
                    }}
                  />
                </div>
              </div>

              <div className="box3-right">
                <div className="left">
                  <div className="clock">
                    {Array.from({ length: 12 }, (_, index) => {
                      const number = index + 1;

                      // Convert angle to radians
                      const angle = (number * 30 - 90) * (Math.PI / 180);

                      // Distance from center
                      const radius = 74;

                      const x = Math.cos(angle) * radius;
                      const y = Math.sin(angle) * radius;

                      return (
                        <span
                          key={number}
                          className="clock-number"
                          style={{
                            left: `calc(50% + ${x}px)`,
                            top: `calc(50% + ${y}px)`,
                          }}
                        >
                          {number}
                        </span>
                      );
                    })}

                    {/* Hour Hand */}
                    <div
                      className="hour-hand"
                      style={{
                        transform: `rotate(${hourAngle}deg)`,
                      }}
                    ></div>

                    {/* Minute Hand */}
                    <div
                      className="minute-hand"
                      style={{
                        transform: `rotate(${minuteAngle}deg)`,
                      }}
                    ></div>

                    {/* Second Hand */}
                    <div
                      className="second-hand"
                      style={{
                        transform: `rotate(${secondAngle}deg)`,
                      }}
                    ></div>

                    {/* Center */}
                    <div className="clock-center"></div>
                  </div>
                </div>
                <div className="right">
                  <h2>Remaining Time</h2>
                  <h3> {remainingTimeText}</h3>
                  <div className="buttons">
                    {punchInTime && !punchOutTime ? (
                      <button
                        className="btn"
                        onClick={confirmPunchOut}
                        disabled={punchingOut}
                      >
                        {punchingOut ? "Punching Out..." : "Punch Out"}
                      </button>
                    ) : !punchInTime ? (
                      <button
                        className="btn"
                        onClick={handlePunchIn}
                        disabled={punchingIn}
                      >
                        {punchingIn ? "Punching In..." : "Punch In"}
                      </button>
                    ) : (
                      <button className="btn" disabled>
                        Day Ended
                      </button>
                    )}
                    <a
                      className="btn2"
                      href={`https://newcrm.diwise.in/login?email=${encodeURIComponent(
                        user?.email || "",
                      )}&password=${encodeURIComponent(
                        user?.password || "",
                      )}&empName=${encodeURIComponent(
                        formatName(user?.employeeName || ""),
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      LogIn to CRM
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="box4">
              {/* CRM Entries */}
              <div className="box4-left crm-section">
                <div className="heading-title crm-heading">
                  <div className="crm-title">
                    <LuUsers />
                    <span>CRM Entries</span>
                  </div>

                  <a
                    href="https://newcrm.diwise.in/"
                    className="view-all"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View All →
                  </a>
                </div>

                <div className="crm-table">
                  <Table
                    columns={[
                      {
                        title: "Task ID",
                        dataIndex: "taskId",
                        key: "taskId",
                        width: 90,
                        render: (value) => value || "--",
                      },

                      {
                        title: "Client",
                        dataIndex: "clientName",
                        key: "clientName",
                        width: 140,
                        render: (value) => (
                          <span className="crm-client-name">
                            {value || "--"}
                          </span>
                        ),
                      },

                      {
                        title: "Project",
                        dataIndex: "projectName",
                        key: "projectName",
                        width: 140,
                        render: (value) => (
                          <span className="crm-project-name">
                            {value || "--"}
                          </span>
                        ),
                      },

                      {
                        title: "Task",
                        dataIndex: "workTitle",
                        key: "workTitle",
                        width: 200,
                        render: (value) => (
                          <span className="crm-task-name">{value || "--"}</span>
                        ),
                      },

                      {
                        title: "Entry Date",
                        dataIndex: "entryDate",
                        key: "entryDate",
                        width: 145,
                        render: (date) =>
                          date
                            ? new Date(date).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })
                            : "--",
                      },

                      {
                        title: "Status",
                        dataIndex: "status",
                        key: "status",
                        width: 100,

                        render: (status) => {
                          const normalizedStatus = String(status || "")
                            .trim()
                            .toLowerCase()
                            .replace(/[-_]/g, " ");

                          let color = "default";

                          if (
                            normalizedStatus === "completed" ||
                            normalizedStatus === "complete" ||
                            normalizedStatus === "done"
                          ) {
                            color = "success";
                          } else if (
                            normalizedStatus === "in progress" ||
                            normalizedStatus === "inprogress"
                          ) {
                            color = "processing";
                          } else if (
                            normalizedStatus === "pending" ||
                            normalizedStatus === "open"
                          ) {
                            color = "warning";
                          } else if (
                            normalizedStatus === "cancelled" ||
                            normalizedStatus === "canceled"
                          ) {
                            color = "error";
                          }

                          return <Tag color={color}>{status || "Pending"}</Tag>;
                        },
                      },
                    ]}
                    dataSource={crmEntries.map((entry, index) => ({
                      key: entry.id || entry.taskId || index,

                      taskId:
                        entry.taskId ||
                        entry.task_id ||
                        entry.id ||
                        `TASK-${index + 1}`,

                      clientName:
                        entry.clientName ||
                        entry.client_name ||
                        entry.client ||
                        "--",

                      projectName:
                        entry.projectName ||
                        entry.project_name ||
                        entry.project ||
                        "--",

                      workTitle:
                        entry.workTitle ||
                        entry.work_title ||
                        entry.taskTitle ||
                        entry.task_title ||
                        entry.workDescription ||
                        entry.work_description ||
                        entry.description ||
                        "--",

                      entryDate:
                        entry.entryDate ||
                        entry.entry_date ||
                        entry.startingDate ||
                        entry.starting_date ||
                        null,

                      status:
                        entry.deadlineStatus ||
                        entry.deadline_status ||
                        entry.status ||
                        "Pending",
                    }))}
                    loading={crmLoading}
                    bordered={false}
                    size="small"
                    pagination={false}
                    rowClassName={(_, index) =>
                      index % 2 === 0
                        ? "crm-table-row-light"
                        : "crm-table-row-dark"
                    }
                  />
                </div>
              </div>

              {/* Team Status */}
              <div className="box4-right">
                <div className="notification-header">
                  <div className="notification-title">
                    <span
                      onClick={() => {
                        setShowUnread(false);
                        getNotifications();
                      }}
                    >
                      Notifications
                    </span>
                  </div>

                  <div
                    className="notification-count"
                    onClick={() => {
                      getUnreadNotifications();
                      setShowUnread(true);
                    }}
                  >
                    <LuBell />

                    <span className="count">{notificationCount}</span>
                  </div>
                </div>

                <div className="notification-list">
                  {notificationLoader ? (
                    <div className="notification-loading">
                      Loading notifications...
                    </div>
                  ) : displayedNotifications.length === 0 ? (
                    <div className="notification-empty">
                      {showUnread
                        ? "No unread notifications"
                        : "No notifications"}
                    </div>
                  ) : (
                    displayedNotifications.map((notification) => (
                      <div
                        className={`notification-item ${notification?.isRead ? "read" : "unread"
                          }`}
                        key={notification.id}
                        onClick={() => handleNotificationClick(notification)}
                      >
                        {/* Check Icon */}
                        <div className="notification-icon">
                          <LuCheck />
                        </div>

                        {/* Notification Content */}
                        <div className="notification-content">
                          <h4>{notification?.title || "Notification"}</h4>

                          <p>{getNotificationPreview(notification?.message)}</p>

                          <span className="notification-date">
                            {notification?.createdAt
                              ? new Date(notification.createdAt).toLocaleString(
                                "en-IN",
                                {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                },
                              )
                              : "--"}
                          </span>
                        </div>

                        {/* Show dot only for unread */}
                        {!notification?.isRead && (
                          <span className="notification-dot"></span>
                        )}
                      </div>
                    ))
                  )}
                </div>
                {showNotificationModal && selectedNotification && (
                  <div
                    className="notification-modal-overlay"
                    onClick={() => setShowNotificationModal(false)}
                  >
                    <div
                      className="notification-modal"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="notification-modal-header">
                        <div className="notification-modal-title-wrapper">
                          <div className="notification-modal-icon">
                            <LuBell />
                          </div>

                          <div>
                            <h3>
                              {selectedNotification?.title || "Notification"}
                            </h3>

                            <span>Notification</span>
                          </div>
                        </div>

                        <button
                          type="button"
                          className="notification-modal-close"
                          onClick={() => setShowNotificationModal(false)}
                        >
                          ×
                        </button>
                      </div>

                      <div className="notification-modal-body">
                        <p className="notification-modal-date">
                          {selectedNotification?.createdAt
                            ? new Date(
                              selectedNotification.createdAt,
                            ).toLocaleString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                            : "--"}
                        </p>

                        <div className="notification-full-message">
                          {stripHtml(selectedNotification?.message || "")}
                        </div>
                        <div className="notification-modal-actions">
                          <button
                            type="button"
                            className="notification-modal-cancel"
                            onClick={() => setShowNotificationModal(false)}
                          >
                            Close
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="right-side">
            <div className="top-box1">
              <div className="leave-header">
                <div className="leave-title">
                  <LuListChecks />
                  <span>Leave Management</span>
                </div>
              </div>

              <div className="leave-content">
                <div className="leave-chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={leaveData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={68}
                        startAngle={90}
                        endAngle={-270}
                      >
                        {leaveData.map((item) => (
                          <Cell key={item.name} fill={item.color} />
                        ))}
                      </Pie>

                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="chart-center">
                    <strong>{totalPaidLeaves}</strong>
                    <span>Total Leaves</span>
                  </div>
                </div>

                <div className="leave-legend">
                  {leaveData.map((item) => (
                    <div className="legend-row" key={item.name}>
                      <div className="legend-left">
                        <span
                          className="legend-dot"
                          style={{
                            backgroundColor: item.color,
                          }}
                        ></span>

                        <span>{item.name}</span>
                      </div>

                      <strong>{item.value}</strong>
                    </div>
                  ))}
                </div>
              </div>
              <div className="buttons">
                <Link to="/leaveApplication">
                  <button className="btn">Apply Leave</button>
                </Link>
                <a className="btn2" href="/empLeaveManagement">
                  View Leaves
                </a>
              </div>
            </div>

            <div className="middle-box2">
              <div className="calendar-header">
                <div className="calendar-title">
                  <div className="calendar-icon">
                    <FaCalendarAlt />
                  </div>

                  <div>
                    <h3>Attendance Calendar</h3>
                    <p>Track your daily attendance</p>
                  </div>
                </div>
              </div>

              <div className="calendar-body">
                <Calender attendanceData={attendanceData} />
              </div>

              <div className="chart-legend">
                <div className="legend-item">
                  <span className="dot present"></span>
                  <span>Present</span>
                </div>

                <div className="legend-item">
                  <span className="dot absent"></span>
                  <span>Absent</span>
                </div>

                <div className="legend-item">
                  <span className="dot half-day"></span>
                  <span>Half Day</span>
                </div>
                <div className="legend-item">
                  <span className="dot today"></span>
                  <span>Today</span>
                </div>
              </div>
            </div>

            <div className="last-box3">
              {/* Header */}
              <div className="birthday-header">
                <div className="birthday-title">
                  <LuCake />
                  <span>Birthdays This Month</span>
                </div>
              </div>

              {/* Birthday List */}
              <div className="birthday-list">
                {birthdayLoader ? (
                  <div className="birthday-loading">Loading birthdays...</div>
                ) : birthdayEmployees.length > 0 ? (
                  birthdayEmployees.map((employee) => (
                    <div className="birthday-item" key={employee.id}>
                      {/* Employee Avatar */}
                      <div className="birthday-avatar">
                        {employee.name
                          .split(" ")
                          .filter(Boolean)
                          .map((word) => word[0])
                          .join("")
                          .toUpperCase()}
                      </div>

                      {/* Employee Information */}
                      <div className="birthday-info">
                        <h4>{employee.name}</h4>
                        <p>{employee.designation}</p>
                      </div>

                      {/* Birthday Date */}
                      {employee.birthday && (
                        <div className="birthday-date">{employee.birthday}</div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="birthday-empty">No birthdays this month</div>
                )}
              </div>
            </div>
          </div>
        </div>
</MainPanel>

<PunchOutPopup
  open={showPunchOutPopup}
  onClose={() => setShowPunchOutPopup(false)}
  punchInTime={punchOutSummary.punchInTime}
  punchOutTime={punchOutSummary.punchOutTime}
  attendanceStatus={punchOutSummary.attendanceStatus}
  workingDuration={punchOutSummary.workingDuration}
/>

<BirthdayPopup
  open={showBirthdayPopup}
  notification={birthdayNotification}
  employee={user}
  onClose={handleBirthdayPopupClose}
/>
    </>
  );
};

export default EmployeeDash;
