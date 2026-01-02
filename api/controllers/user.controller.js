import Student from "../models/student.model.js";
import { errorHandler } from "../utils/error.js";
import bcryptjs from "bcryptjs";
import Staff from "../models/staff.model.js";
import Department from "../models/department.model.js";
import Batch from "../models/batch.model.js";
import Section from "../models/section.model.js";

export const updateUser = async (req, res, next) => {
  const {
    roll_no,
    register_no,
    name,
    email,
    phone,
    departmentId,
    sectionId,
    section_name,
    batchId,
    currentPassword,
    newPassword,
  } = req.body;

  try {
    const user = await Student.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    if (currentPassword) {
      const isPasswordValid = await bcryptjs.compare(
        currentPassword,
        user.password
      );
      if (!isPasswordValid) {
        return res
          .status(401)
          .json({ message: "Current password is incorrect" });
      }
    }
    if (newPassword) {
      if (newPassword.length < 8 || newPassword.length > 16) {
        return res.status(400).json({
          message: "Password must be at least 8 and atmosr 16 characters",
        });
      }
      req.body.password = await bcryptjs.hash(newPassword, 10);
    }
    const updatedFields = {
      roll_no,
      register_no,
      name,
      email,
      phone,
      departmentId,
      sectionId,
      section_name,
      batchId,
    };
    const updatedUser = await Student.findByIdAndUpdate(
      req.params.id,
      { $set: updatedFields },
      { new: true }
    );
    const { password, ...rest } = updatedUser._doc;
    res.status(200).json(rest);
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (req, res, next) => {
  if (req.user.id !== req.params.userId) {
    return next(errorHandler(403, "You are not allowed to delete this user"));
  }
  try {
    await User.findByIdAndDelete(req.params.userId);
    res.status(200).json("User has been deleted");
  } catch (error) {
    next(error);
  }
};

export const getStaffProfile = async (req, res, next) => {
  try {
    const { userId } = req.params;

    const staffProfile = await Staff.findById(userId)
      .populate({
        path: "staff_handle_dept",
        select: "dept_name dept_acronym",
        model: "Department",
      })
      .populate({
        path: "staff_handle_batch",
        select: "batch_name",
        model: "Batch",
      })
      .populate({
        path: "staff_handle_section",
        select: "section_name",
        model: "Section",
      })
      .populate({
        path: "mentorHandlingData.handlingBatchId",
        select: "batch_name",
        model: "Batch",
      })
      .populate({
        path: "mentorHandlingData.handlingSectionId",
        select: "section_name",
        model: "Section",
      })
      .select("-password")
      .lean();

    if (!staffProfile) {
      return next(errorHandler(404, "Staff profile not found"));
    }

    // Format the response with correct field names
    const formattedProfile = {
      id: staffProfile._id,
      staffId: staffProfile.staff_id,
      name: staffProfile.staff_name,
      email: staffProfile.staff_mail,
      phone: staffProfile.staff_phone,
      department: {
        id: staffProfile.staff_handle_dept?._id,
        name: staffProfile.staff_handle_dept?.dept_name || "Not Assigned",
        acronym: staffProfile.staff_handle_dept?.dept_acronym,
      },
      batch: {
        id: staffProfile.staff_handle_batch?._id,
        name: staffProfile.staff_handle_batch?.batch_name || "Not Assigned",
      },
      section: {
        id: staffProfile.staff_handle_section?._id,
        name: staffProfile.staff_handle_section?.section_name || "Not Assigned",
      },
      roles: {
        isMentor: staffProfile.isMentor || false,
        isClassIncharge: staffProfile.isClassIncharge || false,
        isPEStaff: staffProfile.isPEStaff || false,
      },
      mentorHandlingData:
        staffProfile.mentorHandlingData?.map((data) => ({
          batch: {
            id: data.handlingBatchId?._id,
            name: data.handlingBatchId?.batch_name,
          },
          section: {
            id: data.handlingSectionId?._id,
            name: data.handlingSectionId?.section_name,
          },
        })) || [],
      sectionName: staffProfile.section_name,
    };

    res.status(200).json(formattedProfile);
  } catch (error) {
    console.error("Error in getStaffProfile:", error);
    next(error);
  }
};

export const getStudent = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return next(errorHandler(404, "Student not found"));

    const { password, ...rest } = student._doc;
    res.status(200).json(rest);
  } catch (error) {
    next(error);
  }
};

export const getStaff = async (req, res, next) => {
  try {
    const staff = await Staff.findById(req.params.id);
    if (!staff) return next(errorHandler(404, "Staff not found"));

    const { password, ...rest } = staff._doc;
    res.status(200).json(rest);
  } catch (error) {
    next(error);
  }
};

// Add Support Staff
export const addSupportStaff = async (req, res, next) => {
  try {
    const { staff_id, staff_name, staff_mail, staff_phone, staff_handle_dept } =
      req.body;

    // Validate required fields
    if (!staff_id || !staff_name || !staff_handle_dept) {
      return next(
        errorHandler(400, "Staff ID, name, and department are required")
      );
    }

    // Check if staff_id already exists
    const existingStaff = await Staff.findOne({ staff_id });
    if (existingStaff) {
      return next(errorHandler(400, "Staff ID already exists"));
    }

    // Hash the password (default password is staff_id)
    const hashedPassword = await bcryptjs.hash(staff_id, 10);

    // Create new support staff with minimal required fields
    const newStaff = new Staff({
      staff_id,
      staff_name,
      staff_mail,
      staff_phone,
      staff_handle_dept,
      staff_role: "Support Staff",
      password: hashedPassword, // Hashed password
      userType: "Staff",
      isMentor: false,
      isClassIncharge: false,
      isPEStaff: false,
      isHod: false,
    });

    await newStaff.save();

    // Return staff without password
    const { password, ...staffData } = newStaff._doc;
    res.status(201).json({
      success: true,
      message: "Support staff added successfully",
      staff: staffData,
    });
  } catch (error) {
    console.error("Error adding support staff:", error);
    next(error);
  }
};

// Get Support Staff by Department
export const getSupportStaffByDepartment = async (req, res, next) => {
  try {
    const { departmentId } = req.params;

    const supportStaff = await Staff.find({
      staff_handle_dept: departmentId,
      staff_role: "Support Staff",
    })
      .populate({
        path: "staff_handle_dept",
        select: "dept_name dept_acronym",
        model: "Department",
      })
      .select("-password")
      .sort({ staff_name: 1 });

    res.status(200).json({
      success: true,
      staff: supportStaff,
    });
  } catch (error) {
    console.error("Error fetching support staff:", error);
    next(error);
  }
};

// Get All Support Staff
export const getAllSupportStaff = async (req, res, next) => {
  try {
    const supportStaff = await Staff.find({
      staff_role: "Support Staff",
    })
      .populate({
        path: "staff_handle_dept",
        select: "dept_name dept_acronym",
        model: "Department",
      })
      .select("-password")
      .sort({ staff_name: 1 });

    res.status(200).json({
      success: true,
      staff: supportStaff,
    });
  } catch (error) {
    console.error("Error fetching all support staff:", error);
    next(error);
  }
};

// Delete Support Staff
export const deleteSupportStaff = async (req, res, next) => {
  try {
    const { staffId } = req.params;

    // Validate staffId format
    if (!staffId || staffId.length !== 24) {
      return next(errorHandler(400, "Invalid staff ID format"));
    }

    const staff = await Staff.findById(staffId);
    if (!staff) {
      return next(errorHandler(404, "Support staff not found"));
    }

    if (staff.staff_role !== "Support Staff") {
      return next(
        errorHandler(
          400,
          "Only support staff can be deleted through this endpoint"
        )
      );
    }

    await Staff.findByIdAndDelete(staffId);

    res.status(200).json({
      success: true,
      message: "Support staff deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting support staff:", error);
    next(error);
  }
};

// Get Department Staff Overview
export const getDepartmentStaffOverview = async (req, res, next) => {
  try {
    const { departmentId } = req.params;

    // Get department info
    const department = await Department.findById(departmentId)
      .populate({
        path: "batches",
        populate: {
          path: "sections",
        },
      })
      .select("_id dept_name dept_acronym dept_head");

    if (!department) {
      return res.status(404).json({
        success: false,
        message: "Department not found",
      });
    }

    // Get all staff for this department
    const allStaff = await Staff.find({
      staff_handle_dept: departmentId,
    }).select(
      "_id staff_id staff_name staff_mail staff_phone staff_role isClassIncharge isMentor isHod isPEStaff"
    );

    // Group staff by roles
    const staffByRole = {
      classIncharges: allStaff.filter((staff) => staff.isClassIncharge),
      mentors: allStaff.filter((staff) => staff.isMentor),
      peStaff: allStaff.filter((staff) => staff.isPEStaff),
      otherStaff: allStaff.filter(
        (staff) =>
          !staff.isHod &&
          !staff.isClassIncharge &&
          !staff.isMentor &&
          !staff.isPEStaff
      ),
      hod: allStaff.filter((staff) => staff.isHod),
    };

    // Process batches and sections with staff assignments
    const batches = [];
    for (const batch of department.batches) {
      const batchData = {
        _id: batch._id,
        batch_name: batch.batch_name,
        sections: [],
      };

      for (const section of batch.sections) {
        // Get staff assigned to this section
        const sectionStaff = await Staff.find({
          staff_handle_section: section._id,
        }).select(
          "_id staff_id staff_name staff_mail staff_phone staff_role isClassIncharge isMentor"
        );

        const classIncharge = sectionStaff.find(
          (staff) => staff.isClassIncharge
        );
        const mentors = sectionStaff.filter((staff) => staff.isMentor);

        batchData.sections.push({
          _id: section._id,
          section_name: section.section_name,
          classIncharge: classIncharge
            ? {
                _id: classIncharge._id,
                staff_id: classIncharge.staff_id,
                staff_name: classIncharge.staff_name,
                staff_mail: classIncharge.staff_mail,
                staff_phone: classIncharge.staff_phone,
                staff_role: classIncharge.staff_role,
              }
            : null,
          mentors: mentors.map((mentor) => ({
            _id: mentor._id,
            staff_id: mentor.staff_id,
            staff_name: mentor.staff_name,
            staff_mail: mentor.staff_mail,
            staff_phone: mentor.staff_phone,
            staff_role: mentor.staff_role,
          })),
        });
      }

      batches.push(batchData);
    }

    // Calculate summary statistics
    const summary = {
      totalBatches: department.batches.length,
      totalSections: department.batches.reduce(
        (total, batch) => total + batch.sections.length,
        0
      ),
      totalStaff: allStaff.length,
      hodCount: staffByRole.hod.length,
    };

    const result = {
      department: {
        _id: department._id,
        dept_name: department.dept_name,
        dept_acronym: department.dept_acronym,
        dept_head: department.dept_head,
      },
      summary,
      staffByRole,
      batches,
    };
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Error fetching department staff overview:", error);
    next(error);
  }
};

// Delete Staff
export const deleteStaff = async (req, res, next) => {
  try {
    const { staffId } = req.params;

    // Validate staffId format
    if (!staffId || staffId.length !== 24) {
      return next(errorHandler(400, "Invalid staff ID format"));
    }

    const staff = await Staff.findById(staffId);
    if (!staff) {
      return next(errorHandler(404, "Staff not found"));
    }

    // If staff is assigned to a section, remove them from the section
    if (staff.staff_handle_section) {
      const section = await Section.findById(staff.staff_handle_section);
      if (section) {
        // Remove as class incharge if applicable
        if (section.classIncharge?.toString() === staffId) {
          section.classIncharge = null;
        }
        // Remove from mentors array if applicable
        section.mentors = section.mentors.filter(
          (mentorId) => mentorId.toString() !== staffId
        );
        await section.save();
      }
    }

    // Delete the staff
    await Staff.findByIdAndDelete(staffId);

    res.status(200).json({
      success: true,
      message: "Staff deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting staff:", error);
    next(error);
  }
};

// Update Staff Assignment
export const updateStaffAssignment = async (req, res, next) => {
  try {
    const { staffId } = req.params;
    const { action, batchId, sectionId, role } = req.body;

    if (!staffId || staffId.length !== 24) {
      return next(errorHandler(400, "Invalid staff ID format"));
    }

    const staff = await Staff.findById(staffId);
    if (!staff) {
      return next(errorHandler(404, "Staff not found"));
    }

    if (action === "remove") {
      // Remove current assignment
      if (staff.staff_handle_section) {
        const section = await Section.findById(staff.staff_handle_section);
        if (section) {
          // Remove as class incharge
          if (section.classIncharge?.toString() === staffId) {
            section.classIncharge = null;
          }
          // Remove from mentors
          section.mentors = section.mentors.filter(
            (mentorId) => mentorId.toString() !== staffId
          );
          await section.save();
        }
      }

      // Clear staff assignment fields
      staff.staff_handle_batch = null;
      staff.staff_handle_section = null;
      staff.section_name = null;
      staff.isClassIncharge = false;
      staff.isMentor = false;
      staff.classInchargeBatchId = null;
      staff.classInchargeSectionId = null;
      staff.mentorHandlingData = [];

      await staff.save();

      return res.status(200).json({
        success: true,
        message: "Assignment removed successfully",
      });
    }

    if (action === "assign") {
      // Validate required fields
      if (!batchId || !sectionId || !role) {
        return next(
          errorHandler(400, "Batch ID, Section ID, and Role are required")
        );
      }

      // Validate batch and section exist
      const batch = await Batch.findById(batchId);
      if (!batch) {
        return next(errorHandler(404, "Batch not found"));
      }

      const section = await Section.findById(sectionId);
      if (!section) {
        return next(errorHandler(404, "Section not found"));
      }

      // Remove from previous assignment if exists
      if (staff.staff_handle_section) {
        const prevSection = await Section.findById(staff.staff_handle_section);
        if (prevSection) {
          if (prevSection.classIncharge?.toString() === staffId) {
            prevSection.classIncharge = null;
          }
          prevSection.mentors = prevSection.mentors.filter(
            (mentorId) => mentorId.toString() !== staffId
          );
          await prevSection.save();
        }
      }

      // Handle role assignment
      if (role === "Class Incharge") {
        // Check if section already has a class incharge
        if (
          section.classIncharge &&
          section.classIncharge.toString() !== staffId
        ) {
          // Remove previous class incharge
          const prevClassIncharge = await Staff.findById(section.classIncharge);
          if (prevClassIncharge) {
            prevClassIncharge.isClassIncharge = false;
            prevClassIncharge.classInchargeBatchId = null;
            prevClassIncharge.classInchargeSectionId = null;
            await prevClassIncharge.save();
          }
        }

        // Assign as class incharge
        section.classIncharge = staffId;
        staff.isClassIncharge = true;
        staff.classInchargeBatchId = batchId;
        staff.classInchargeSectionId = sectionId;
      } else if (role === "Mentor") {
        // Add to mentors array if not already present
        if (!section.mentors.includes(staffId)) {
          section.mentors.push(staffId);
        }

        // Add to mentorHandlingData if not already present
        const existingMentorData = staff.mentorHandlingData.find(
          (data) =>
            data.handlingBatchId?.toString() === batchId &&
            data.handlingSectionId?.toString() === sectionId
        );

        if (!existingMentorData) {
          staff.mentorHandlingData.push({
            handlingBatchId: batchId,
            handlingSectionId: sectionId,
          });
        }

        staff.isMentor = true;
      }

      // Update staff assignment fields
      staff.staff_handle_batch = batchId;
      staff.staff_handle_section = sectionId;
      staff.section_name = section.section_name;

      await section.save();
      await staff.save();

      return res.status(200).json({
        success: true,
        message: "Staff assigned successfully",
      });
    }

    return next(errorHandler(400, "Invalid action. Use 'remove' or 'assign'"));
  } catch (error) {
    console.error("Error updating staff assignment:", error);
    next(error);
  }
};

// Get Students by Section ID
export const getStudentsBySection = async (req, res, next) => {
  try {
    const { sectionId } = req.params;

    if (!sectionId) {
      return next(errorHandler(400, "Section ID is required"));
    }

    const students = await Student.find({ sectionId })
      .populate("departmentId", "dept_name dept_acronym")
      .populate("batchId", "batch_name")
      .populate("sectionId", "section_name")
      .populate("mentorId", "staff_name staff_id")
      .select("-password")
      .sort({ roll_no: 1 });

    res.status(200).json({
      success: true,
      students,
    });
  } catch (error) {
    console.error("Error fetching students by section:", error);
    next(error);
  }
};

// Add Student Manually
export const addStudent = async (req, res, next) => {
  try {
    const {
      roll_no,
      register_no,
      name,
      email,
      phone,
      parent_phone,
      departmentId,
      batchId,
      sectionId,
      section_name,
      mentorId,
      status = "active",
    } = req.body;

    // Validate required fields
    if (
      !roll_no ||
      !register_no ||
      !name ||
      !email ||
      !phone ||
      !departmentId ||
      !batchId ||
      !sectionId ||
      !section_name
    ) {
      return next(
        errorHandler(
          400,
          "Roll number, register number, name, email, phone, department, batch, and section are required"
        )
      );
    }

    // Check if roll_no already exists
    const existingStudentByRoll = await Student.findOne({ roll_no });
    if (existingStudentByRoll) {
      return next(errorHandler(400, "Roll number already exists"));
    }

    // Check if register_no already exists
    const existingStudentByReg = await Student.findOne({ register_no });
    if (existingStudentByReg) {
      return next(errorHandler(400, "Register number already exists"));
    }

    // Check if email already exists
    const existingStudentByEmail = await Student.findOne({ email });
    if (existingStudentByEmail) {
      return next(errorHandler(400, "Email already exists"));
    }

    // Verify department, batch, and section exist
    const department = await Department.findById(departmentId);
    if (!department) {
      return next(errorHandler(404, "Department not found"));
    }

    const batch = await Batch.findById(batchId);
    if (!batch) {
      return next(errorHandler(404, "Batch not found"));
    }

    const section = await Section.findById(sectionId);
    if (!section) {
      return next(errorHandler(404, "Section not found"));
    }

    // Verify mentor if provided
    if (mentorId) {
      const mentor = await Staff.findById(mentorId);
      if (!mentor || !mentor.isMentor) {
        return next(errorHandler(404, "Mentor not found or invalid"));
      }
    }

    // Hash password (default is register_no)
    const hashedPassword = await bcryptjs.hash(register_no.toString(), 10);

    // Create student record
    const studentData = {
      roll_no: roll_no.trim(),
      register_no: register_no.trim(),
      password: hashedPassword,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      parent_phone: parent_phone?.trim() || "",
      departmentId,
      batchId,
      sectionId,
      section_name: section_name.trim(),
      mentorId: mentorId || null,
      userType: "Student",
      status: status || "active",
    };

    const newStudent = await Student.create(studentData);

    // Return student without password
    const { password, ...studentResponse } = newStudent._doc;

    res.status(201).json({
      success: true,
      message: "Student added successfully",
      student: studentResponse,
    });
  } catch (error) {
    console.error("Error adding student:", error);
    if (error.code === 11000) {
      // Duplicate key error
      const field = Object.keys(error.keyPattern)[0];
      return next(errorHandler(400, `${field} already exists`));
    }
    next(error);
  }
};

// Update Student
export const updateStudent = async (req, res, next) => {
  try {
    const { studentId } = req.params;
    const {
      roll_no,
      register_no,
      name,
      email,
      phone,
      parent_phone,
      departmentId,
      batchId,
      sectionId,
      section_name,
      mentorId,
      status,
    } = req.body;

    if (!studentId) {
      return next(errorHandler(400, "Student ID is required"));
    }

    const student = await Student.findById(studentId);
    if (!student) {
      return next(errorHandler(404, "Student not found"));
    }

    // Check if roll_no, register_no, or email are being changed and if they already exist
    if (roll_no && roll_no !== student.roll_no) {
      const existingRoll = await Student.findOne({ roll_no });
      if (existingRoll) {
        return next(errorHandler(400, "Roll number already exists"));
      }
    }

    if (register_no && register_no !== student.register_no) {
      const existingReg = await Student.findOne({ register_no });
      if (existingReg) {
        return next(errorHandler(400, "Register number already exists"));
      }
    }

    if (email && email !== student.email) {
      const existingEmail = await Student.findOne({ email });
      if (existingEmail) {
        return next(errorHandler(400, "Email already exists"));
      }
    }

    // Verify department, batch, and section exist if provided
    if (departmentId) {
      const department = await Department.findById(departmentId);
      if (!department) {
        return next(errorHandler(404, "Department not found"));
      }
    }

    if (batchId) {
      const batch = await Batch.findById(batchId);
      if (!batch) {
        return next(errorHandler(404, "Batch not found"));
      }
    }

    if (sectionId) {
      const section = await Section.findById(sectionId);
      if (!section) {
        return next(errorHandler(404, "Section not found"));
      }
    }

    // Verify mentor if provided
    if (mentorId) {
      const mentor = await Staff.findById(mentorId);
      if (!mentor || !mentor.isMentor) {
        return next(errorHandler(404, "Mentor not found or invalid"));
      }
    }

    // Update student fields
    const updateFields = {};
    if (roll_no) updateFields.roll_no = roll_no.trim();
    if (register_no) updateFields.register_no = register_no.trim();
    if (name) updateFields.name = name.trim();
    if (email) updateFields.email = email.trim();
    if (phone) updateFields.phone = phone.trim();
    if (parent_phone !== undefined)
      updateFields.parent_phone = parent_phone?.trim() || "";
    if (departmentId) updateFields.departmentId = departmentId;
    if (batchId) updateFields.batchId = batchId;
    if (sectionId) updateFields.sectionId = sectionId;
    if (section_name) updateFields.section_name = section_name.trim();
    if (mentorId !== undefined) updateFields.mentorId = mentorId || null;
    if (status) updateFields.status = status;

    const updatedStudent = await Student.findByIdAndUpdate(
      studentId,
      { $set: updateFields },
      { new: true }
    )
      .populate("departmentId", "dept_name dept_acronym")
      .populate("batchId", "batch_name")
      .populate("sectionId", "section_name")
      .populate("mentorId", "staff_name staff_id")
      .select("-password");

    res.status(200).json({
      success: true,
      message: "Student updated successfully",
      student: updatedStudent,
    });
  } catch (error) {
    console.error("Error updating student:", error);
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return next(errorHandler(400, `${field} already exists`));
    }
    next(error);
  }
};

// Delete Student
export const deleteStudent = async (req, res, next) => {
  try {
    const { studentId } = req.params;

    if (!studentId) {
      return next(errorHandler(400, "Student ID is required"));
    }

    const student = await Student.findById(studentId);
    if (!student) {
      return next(errorHandler(404, "Student not found"));
    }

    await Student.findByIdAndDelete(studentId);

    res.status(200).json({
      success: true,
      message: "Student deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting student:", error);
    next(error);
  }
};
