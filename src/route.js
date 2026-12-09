import { lazy } from "react";

import Profile from "./Pages/EmployeeProfile/Profile";
import EditEmployee from "./Pages/AddEmployee/EditEmployee";
import EditSalary from "./Pages/AddSalary/EditSalary";
import UserList from "./Pages/UserList/UserList";
import Leave_details from "./Pages/LeaveManagement/Leave_details";
import EmployeeICard from "./Pages/EmployeeICard/EmployeeICard";

const Payslip = lazy(() => import("./Pages/Payslip/Payslip"));
const HolidayCalender = lazy(() => import("./Pages/HolidayCalender/HolidayCalender"));
const AddLeave = lazy(() => import("./Pages/LeaveManagement/AddLeave"));
const EmpList = lazy(() => import("./Pages/EmpList/EmpList"));
const LeaveManagement = lazy(() => import("./Pages/LeaveManagement/LeaveManagement"));
const TeamManagement = lazy(() => import("./Pages/TeamManagement/Teams"));
const AddEmployee = lazy(() => import("./Pages/AddEmployee/AddEmployee"));
const AddHoliday = lazy(() => import("./Pages/HolidayCalender/AddHoliday"));
const OfficialNotes = lazy(() => import("./Pages/OfficialNotes/OfficialNotes"));
const SalaryDetails = lazy(() => import("./Pages/AddEmployee/SalaryDetails"));
const UploadDoc = lazy(() => import("./Pages/UploadDoc/UploadDoc"));
const Viewdoc = lazy(() => import("./Pages/Viewdoc/Viewdoc"));
const Empviewdoc = lazy(() => import("./Pages/Empviewdoc/Empviewdoc"));
const AdminDash = lazy(() => import("./Pages/AdminDash/AdminDash"));
const Generatesalary = lazy(() => import("./Pages/Generatesalary/Generatesalary"));
const ApprovalLetter = lazy(() => import("./Pages/ApprovalLetter/ApprovalLetter"));
const EditApproval = lazy(() => import("./Pages/ApprovalLetter/EditApproval"));
const ViewApprovals = lazy(() => import("./Pages/ViewApprovals/ViewApproval"));
const Attendance = lazy(() => import("./Pages/Attendence/Attendance"));
const EmpAttendance = lazy(() => import("./Pages/EmpAttendance/EmpAttendance"));
const AddSalary = lazy(() => import("./Pages/AddSalary/AddSalary"));
const SalaryManagement = lazy(() => import("./Pages/SalaryManagement/SalaryManagement"));
const OfferLetter = lazy(() => import("./Pages/OfferLetter/OfferLetter"));
const JoiningLetter = lazy(() => import("./Pages/JoiningLetter/JoiningLetter"));
const WarningLetter = lazy(() => import("./Pages/WarningLetter/WarningLetter"));
const OfferLetterManagement = lazy(() => import("./Pages/OfferLetterManagement/OfferLetterManagement"));
const IncrementLetter = lazy(() => import("./Pages/IncrementLetter/IncrementLetter"));
const ExperienceLetter = lazy(() => import("./Pages/ExperienceLetter/ExperienceLetter"));
const ReleavingLetter = lazy(() => import("./Pages/ReleavingLetter/ReleavingLetter"));
const InternshipLetter = lazy(() => import("./Pages/InternshipLetter/Internshipletter"));
const PromotionLetter = lazy(() => import("./Pages/PromotionLetter/PromotionLetter"));
const TerminationLetter = lazy(() => import("./Pages/TerminationLetter/TerminationLetter"));
const Empdashboard = lazy(() => import("./Pages/Empdashboard/Empdashboard"));
const LeaveApplication = lazy(() => import("./Pages/LeaveApplication/LeaveApplication"));
const EmpLeaveManagement = lazy(() => import("./Pages/EmpLeaveManagement/EmpLeave"));
const PayslipManagement = lazy(() => import("./Pages/PayslipManagement/Payslipmanagement"));
const RegisterDevice = lazy(() => import("./Pages/RegisterDevice/RegisterDevice"));
const JoiningLetterManagement = lazy(() => import("./Pages/JoiningLetter/JoiningLetterManagement"));
import OtherAdminAttendance from "./Pages/OtherAdminAttendance/OtherAdminAttendance";
export const routes = [
  {
    name: "All Employees",
    path: "/empList",
    comp: EmpList,
    adminonly: false,
    employeeonly: false,
  },

  {
    name: "RegisterDevice",
    path: "/registerDevice",
    comp: RegisterDevice,
  },

  {
    name: "Empdashboard",
    path: "/Empdashboard",
    comp: Empdashboard,
    adminonly: false,
    employeeonly: true,
  },

  {
    name: "My Profile",
    path: "/profile/:employeeId",
    comp: Profile,
    adminonly: false,
    employeeonly: true,
  },

  {
    name: "Upload Documents",
    path: "/uploadDoc",
    comp: UploadDoc,
    adminonly: false,
    employeeonly: true,
  },

  {
    name: "Viewdoc",
    path: "/Viewdoc",
    comp: Viewdoc,
  },
  {
    name: "AddLeave",
    path: "/addLeave",
    comp: AddLeave,
    adminonly: true,
  },

  {
    name: "Empviewdoc",
    path: "/Empviewdoc",
    comp: Empviewdoc,
  },

  {
    name: "LeaveManagement",
    path: "/leaveManagement",
    comp: LeaveManagement,
  },
  {
    name: "LeaveApplication",
    path: "/leaveApplication",
    comp: LeaveApplication,
  },

  {
    name: "Payslip",
    path: "/Payslip",
    comp: Payslip,

    employeeonly: false,
  },
  {
    name: "EmpLeaveManagement",
    path: "/empLeaveManagement",
    comp: EmpLeaveManagement,
  },

  {
    path: "/other-admin-attendance",
    comp: OtherAdminAttendance,
    otheradminonly: true,
  },
  /* =====================================================
     ADMIN
  ===================================================== */

  {
    name: "All Users",
    path: "/userlist",
    comp: UserList,
    adminonly: true,
    employeeonly: false,
  },

  {
    name: "Add Employee",
    path: "/addEmployee",
    comp: AddEmployee,
    adminonly: true,
    employeeonly: false,
  },

  {
    name: "EmployeeICard",
    path: "/employeeicard",
    comp: EmployeeICard,
    adminonly: true,
    employeeonly: false,
  },

  {
    name: "Edit Employee",
    path: "/editEmployee/:employeeId",
    comp: EditEmployee,
    adminonly: true,
    employeeonly: false,
  },

  {
    name: "Edit Salary",
    path: "/editSalary/:sId",
    comp: EditSalary,
    adminonly: true,
    employeeonly: false,
  },

  {
    name: "OfficialNotes",
    path: "/officialNotes",
    comp: OfficialNotes,
    adminonly: true,
    employeeonly: false,
  },

  {
    name: "SalaryDetails",
    path: "/salaryDetails",
    comp: SalaryDetails,
    adminonly: true,
    employeeonly: false,
  },

  {
    name: "AdminDash",
    path: "/",
    comp: AdminDash,
    adminonly: true,
    employeeonly: false,
  },

  {
    name: "Generatesalary",
    path: "/generatesalary",
    comp: Generatesalary,
    adminonly: true,
    employeeonly: false,
  },

  {
    name: "Attendance",
    path: "/attendance",
    comp: Attendance,
    adminonly: true,
    employeeonly: false,
  },
  {
    name: "EmpAttendance",
    path: "/empattendance",
    comp: EmpAttendance,
    employeeonly: true,
  },

  {
    name: "AddSalary",
    path: "/addSalary",
    comp: AddSalary,
    adminonly: true,
    employeeonly: false,
  },

  {
    name: "SalaryManagement",
    path: "/salaryManagement",
    comp: SalaryManagement,
    adminonly: true,
    employeeonly: false,
  },
  {
    name: "PayslipManagement",
    path: "/payslipManagement",
    comp: PayslipManagement,
    employeeonly: true,
  },

  {
    name: "OfferLetter",
    path: "/offerLetter",
    comp: OfferLetter,
    adminonly: true,
    employeeonly: false,
  },
  {
    name: "JoiningLetter",
    path: "/joiningLetter",
    comp: JoiningLetter,
    adminonly: true,
    employeeonly: false,
  },
  {
    name: "WarningLetter",
    path: "/warningLetter",
    comp: WarningLetter,
    adminonly: true,
    employeeonly: false,
  },
  {
    name: "OfferLetterManagement",
    path: "/offerLettermanagement",
    comp: OfferLetterManagement,
    adminonly: true,
    employeeonly: false,
  },
  {
    name: "JoiningLetterManagement",
    path: "/joiningLettermanagement",
    comp: JoiningLetterManagement,
    adminonly: true,
    employeeonly: false,
  },

  {
    name: "IncrementLetter",
    path: "/incrementLetter",
    comp: IncrementLetter,
    adminonly: true,
    employeeonly: false,
  },
  {
    name: "ReleavingLetter",
    path: "/releavingLetter",
    comp: ReleavingLetter,
    adminonly: true,
  },
  {
    name: "InternshipLetter",
    path: "/internshipLetter",
    comp: InternshipLetter,
    adminonly: true,
  },
  {
    name: "ExperienceLetter",
    path: "/experienceLetter",
    comp: ExperienceLetter,
    adminonly: true,
  },
  {
    name: "PromotionLetter",
    path: "/promotionLetter",
    comp: PromotionLetter,
    adminonly: true,
  },
  {
    name: "TerminationLetter",
    path: "/terminationLetter",
    comp: TerminationLetter,
    adminonly: true,
  },

  {
    name: "EmployeeProfile",
    path: "/EmployeeProfile/:employeeId",
    comp: Profile,
    adminonly: true,
    employeeonly: false,
  },

  {
    name: "EmployeeLeaves",
    path: "/EmployeeLeaves/:employeeId",
    comp: Leave_details,
    adminonly: true,
    employeeonly: false,
  },
  {
    name: "ApprovalLetter",
    path: "/approvalLetter",
    comp: ApprovalLetter,
    adminonly: false,
    employeeonly: true,
  },
  {
    name: "EditApproval",
    path: "/editApproval/:id",
    comp: EditApproval,
    adminonly: false,
    employeeonly: true,
  },
  {
    name: "ViewApprovals",
    path: "/viewApprovals",
    comp: ViewApprovals,
  },
  {
    name: "TeamManagement",
    path: "/teamManagement",
    comp: TeamManagement,
    adminonly: true,
  },
  {
    name: "HolidayCalender",
    path: "/holidayCalender",
    comp: HolidayCalender,
  },
  {
    name: "AddHoliday",
    path: "/addHoliday",
    comp: AddHoliday,
    adminonly: true,
  },
];
