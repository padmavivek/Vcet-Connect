import express from "express";
import {
  deleteUser,
  updateUser,
  getStaffProfile,
  getStudent,
  getStaff,
  addSupportStaff,
  getSupportStaffByDepartment,
  getAllSupportStaff,
  deleteSupportStaff,
  getDepartmentStaffOverview,
  deleteStaff,
  updateStaffAssignment,
  getStudentsBySection,
  addStudent,
  updateStudent,
  deleteStudent,
} from "../controllers/user.controller.js";
import { verifyToken } from "../utils/verifyUser.js";

const router = express.Router();

router.put("/update/:id", verifyToken, updateUser);
router.delete("/delete/:userId", verifyToken, deleteUser);
router.get("/staff/:userId", verifyToken, getStaffProfile);
router.get("/student/:id", getStudent);
router.get("/staff/:id", getStaff);

// Support Staff Management Routes
router.post("/support-staff", addSupportStaff);
router.get("/support-staff", getAllSupportStaff);
router.get(
  "/support-staff/department/:departmentId",
  getSupportStaffByDepartment
);
router.delete("/support-staff/:staffId", deleteSupportStaff);

// Department Staff Overview Routes
router.get(
  "/department-staff-overview/:departmentId",
  getDepartmentStaffOverview
);

// Delete Staff Route
router.delete("/staff/:staffId", verifyToken, deleteStaff);

// Update Staff Assignment Route
router.put("/staff/:staffId/assignment", verifyToken, updateStaffAssignment);

// Student Management Routes
router.get("/students/section/:sectionId", getStudentsBySection);
router.post("/students", addStudent);
router.put("/students/:studentId", updateStudent);
router.delete("/students/:studentId", deleteStudent);

export default router;
