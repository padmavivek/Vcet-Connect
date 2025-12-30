import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import {
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
} from "flowbite-react";
import { ScaleLoader } from "react-spinners";
import {
  Building2,
  Users,
  UserCheck,
  GraduationCap,
  User,
  Settings,
  Eye,
  Edit,
  Trash2,
  Search,
  X,
  Plus,
  Minus,
  AlertCircle,
} from "lucide-react";

const DepartmentStaffManagement = () => {
  const { currentUser } = useSelector((state) => state.user);
  const [departmentOverview, setDepartmentOverview] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState("overview"); // 'overview' or 'assignments'
  const [assignments, setAssignments] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [staffToDelete, setStaffToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isAssigning, setIsAssigning] = useState(false);
  const [showAssignForm, setShowAssignForm] = useState(false);
  const [assignmentForm, setAssignmentForm] = useState({
    batchId: "",
    sectionId: "",
    role: "",
  });
  const [availableSections, setAvailableSections] = useState([]);
  // Fetch department staff overview when component mounts
  useEffect(() => {
    if (currentUser?.departmentId) {
      fetchDepartmentOverview(currentUser.departmentId);
    }
  }, [currentUser]);

  // Initialize assignments from department overview
  useEffect(() => {
    if (departmentOverview?.batches) {
      const initialAssignments = {};

      departmentOverview.batches.forEach((batch) => {
        batch.sections?.forEach((section) => {
          const sectionId = section._id;
          initialAssignments[sectionId] = {
            classIncharge: section.classIncharge || null,
            mentors: section.mentors || [],
            sectionName: section.section_name,
            batchName: batch.batch_name,
          };
        });
      });

      setAssignments(initialAssignments);
    }
  }, [departmentOverview]);

  const fetchDepartmentOverview = async (departmentId) => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch(
        `/api/user/department-staff-overview/${departmentId}`
      );
      const data = await response.json();

      if (response.ok) {
        setDepartmentOverview(data.data);
      } else {
        setError(data.message || "Failed to fetch department overview");
      }
    } catch (error) {
      console.error("Error fetching department overview:", error);
      setError("Failed to fetch department overview");
    } finally {
      setIsLoading(false);
    }
  };

  // Get all available staff (including HODs for display)
  const allStaff = departmentOverview?.staffByRole
    ? [
        ...(departmentOverview.staffByRole.hod || []),
        ...(departmentOverview.staffByRole.classIncharges || []),
        ...(departmentOverview.staffByRole.mentors || []),
        ...(departmentOverview.staffByRole.peStaff || []),
        ...(departmentOverview.staffByRole.otherStaff || []),
      ].filter(
        (staff, index, self) =>
          index === self.findIndex((s) => s._id === staff._id)
      )
    : [];

  // Filter staff based on search query
  const filteredStaff = allStaff.filter(
    (staff) =>
      staff.staff_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      staff.staff_id?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Get staff assignments (sections and batches they are assigned to)
  const getStaffAssignments = (staffId) => {
    const assignmentsList = [];

    if (!departmentOverview?.batches) return assignmentsList;

    departmentOverview.batches.forEach((batch) => {
      batch.sections?.forEach((section) => {
        const roles = [];

        // Check if staff is class incharge
        if (section.classIncharge?._id === staffId) {
          roles.push("Class Incharge");
        }

        // Check if staff is mentor
        if (section.mentors?.some((mentor) => mentor._id === staffId)) {
          roles.push("Mentor");
        }

        if (roles.length > 0) {
          assignmentsList.push({
            batchName: batch.batch_name,
            sectionName: section.section_name,
            roles: roles,
          });
        }
      });
    });

    return assignmentsList;
  };

  const handleEditStaff = (staff) => {
    setSelectedStaff(staff);
    setIsEditModalOpen(true);
    setShowAssignForm(false);
    setAssignmentForm({ batchId: "", sectionId: "", role: "" });
  };

  const handleCloseModal = () => {
    setIsEditModalOpen(false);
    setSelectedStaff(null);
    setShowAssignForm(false);
    setAssignmentForm({ batchId: "", sectionId: "", role: "" });
    setAvailableSections([]);
    setError(null);
  };

  const handleDeleteStaff = (staff) => {
    setStaffToDelete(staff);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!staffToDelete) return;

    try {
      setIsDeleting(true);
      const response = await fetch(`/api/user/staff/${staffToDelete._id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (response.ok) {
        // Refresh department overview
        await fetchDepartmentOverview(currentUser.departmentId);
        setIsDeleteModalOpen(false);
        setStaffToDelete(null);
        setError(null);
      } else {
        setError(data.message || "Failed to delete staff");
      }
    } catch (error) {
      console.error("Error deleting staff:", error);
      setError("Failed to delete staff. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleRemoveAssignment = async () => {
    if (!selectedStaff) return;

    try {
      setIsAssigning(true);
      const response = await fetch(
        `/api/user/staff/${selectedStaff._id}/assignment`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ action: "remove" }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        // Refresh department overview
        await fetchDepartmentOverview(currentUser.departmentId);
        setShowAssignForm(false);
        setAssignmentForm({ batchId: "", sectionId: "", role: "" });
        setError(null);
      } else {
        setError(data.message || "Failed to remove assignment");
      }
    } catch (error) {
      console.error("Error removing assignment:", error);
      setError("Failed to remove assignment. Please try again.");
    } finally {
      setIsAssigning(false);
    }
  };

  const handleBatchChange = (batchId) => {
    setAssignmentForm({ ...assignmentForm, batchId, sectionId: "" });
    // Get sections for selected batch
    const batch = departmentOverview?.batches?.find((b) => b._id === batchId);
    setAvailableSections(batch?.sections || []);
  };

  const handleAssignStaff = async () => {
    if (
      !selectedStaff ||
      !assignmentForm.batchId ||
      !assignmentForm.sectionId ||
      !assignmentForm.role
    ) {
      setError("Please fill all fields");
      return;
    }

    try {
      setIsAssigning(true);
      const response = await fetch(
        `/api/user/staff/${selectedStaff._id}/assignment`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            action: "assign",
            batchId: assignmentForm.batchId,
            sectionId: assignmentForm.sectionId,
            role: assignmentForm.role,
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        // Refresh department overview
        await fetchDepartmentOverview(currentUser.departmentId);
        setShowAssignForm(false);
        setAssignmentForm({ batchId: "", sectionId: "", role: "" });
        setAvailableSections([]);
        setError(null);
      } else {
        setError(data.message || "Failed to assign staff");
      }
    } catch (error) {
      console.error("Error assigning staff:", error);
      setError("Failed to assign staff. Please try again.");
    } finally {
      setIsAssigning(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Department Header */}
      {departmentOverview && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
                {departmentOverview.department.dept_name} (
                {departmentOverview.department.dept_acronym})
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Department Staff Management
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setViewMode("overview")}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  viewMode === "overview"
                    ? "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200"
                    : "text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700"
                }`}
              >
                <Eye size={16} />
                Overview
              </button>
              <button
                onClick={() => setViewMode("assignments")}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  viewMode === "assignments"
                    ? "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200"
                    : "text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700"
                }`}
              >
                <Settings size={16} />
                Assignments
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Conditional Content Based on View Mode */}
      {currentUser?.departmentId && (
        <div className="space-y-6">
          {viewMode === "assignments" ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Staff List - Left Side */}
              <div className="lg:col-span-1">
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4 sticky top-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
                    All Staff ({filteredStaff.length})
                  </h3>

                  {/* Search Input */}
                  <div className="relative mb-4">
                    <Search
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400"
                      size={18}
                    />
                    <input
                      type="text"
                      placeholder="Search by name or ID..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-10 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-700/50 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-slate-300 dark:focus:ring-slate-600 focus:border-transparent"
                    />
                    {searchQuery && (
                      <button
                        onClick={() => setSearchQuery("")}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                      >
                        <X size={18} />
                      </button>
                    )}
                  </div>

                  <div className="space-y-2 max-h-[calc(100vh-300px)] overflow-y-auto">
                    {filteredStaff.map((staff) => (
                      <div
                        key={staff._id}
                        className="bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 rounded-lg p-3 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 flex-1 min-w-0">
                            <User
                              className="text-slate-500 flex-shrink-0"
                              size={16}
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                {staff.staff_name}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                {staff.staff_id}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 flex-shrink-0">
                            <button
                              onClick={() => handleEditStaff(staff)}
                              className="p-1.5 text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded transition-colors"
                              title="Edit"
                            >
                              <Edit size={16} />
                            </button>
                            <button
                              onClick={() => handleDeleteStaff(staff)}
                              className="p-1.5 text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded transition-colors"
                              title="Delete"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                    {filteredStaff.length === 0 && (
                      <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                        {searchQuery
                          ? "No staff found matching your search"
                          : "No staff found"}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Sections - Right Side */}
              <div className="lg:col-span-2">
                <div className="space-y-4">
                  {departmentOverview?.batches?.map((batch) => (
                    <div
                      key={batch._id}
                      className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4"
                    >
                      <h4 className="font-semibold text-gray-900 dark:text-white mb-3">
                        {batch.batch_name}
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {batch.sections?.map((section) => (
                          <div
                            key={section._id}
                            className="border border-slate-200 dark:border-slate-700 rounded-lg p-3"
                          >
                            <h5 className="font-medium text-gray-900 dark:text-white mb-3">
                              {section.section_name}
                            </h5>
                            <div className="space-y-3">
                              {/* Class Incharge */}
                              <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                                  Class Incharge:
                                </p>
                                {assignments[section._id]?.classIncharge ? (
                                  <div className="flex items-center justify-between bg-blue-50 dark:bg-blue-900/20 rounded p-2">
                                    <div className="flex items-center gap-2">
                                      <UserCheck
                                        className="text-blue-500"
                                        size={16}
                                      />
                                      <span className="text-sm text-gray-700 dark:text-gray-300">
                                        {
                                          assignments[section._id].classIncharge
                                            .staff_name
                                        }
                                      </span>
                                    </div>
                                  </div>
                                ) : section.classIncharge ? (
                                  <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-700/50 rounded p-2">
                                    <UserCheck
                                      className="text-slate-400"
                                      size={16}
                                    />
                                    <span className="text-sm text-gray-600 dark:text-gray-400">
                                      {section.classIncharge.staff_name}
                                    </span>
                                  </div>
                                ) : (
                                  <p className="text-xs text-gray-400 dark:text-gray-500 italic">
                                    Not assigned
                                  </p>
                                )}
                              </div>
                              {/* Mentors */}
                              <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                                  Mentors:
                                </p>
                                {assignments[section._id]?.mentors?.length >
                                0 ? (
                                  <div className="space-y-1">
                                    {assignments[section._id].mentors.map(
                                      (mentor) => (
                                        <div
                                          key={mentor._id}
                                          className="flex items-center gap-2 bg-green-50 dark:bg-green-900/20 rounded p-2"
                                        >
                                          <Users
                                            className="text-green-500"
                                            size={16}
                                          />
                                          <span className="text-sm text-gray-700 dark:text-gray-300">
                                            {mentor.staff_name}
                                          </span>
                                        </div>
                                      )
                                    )}
                                  </div>
                                ) : section.mentors?.length > 0 ? (
                                  <div className="space-y-1">
                                    {section.mentors.map((mentor) => (
                                      <div
                                        key={mentor._id}
                                        className="flex items-center gap-2 bg-slate-50 dark:bg-slate-700/50 rounded p-2"
                                      >
                                        <Users
                                          className="text-slate-400"
                                          size={16}
                                        />
                                        <span className="text-sm text-gray-600 dark:text-gray-400">
                                          {mentor.staff_name}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <p className="text-xs text-gray-400 dark:text-gray-500 italic">
                                    No mentors assigned
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Loading State */}
              {isLoading && (
                <div className="flex items-center justify-center p-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                  <span className="ml-3 text-gray-600">
                    Loading department overview...
                  </span>
                </div>
              )}

              {/* Summary Cards */}
              {departmentOverview && !isLoading && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">
                          Total Batches
                        </p>
                        <h3 className="text-2xl font-bold dark:text-gray-200">
                          {departmentOverview?.summary?.totalBatches || 0}
                        </h3>
                      </div>
                      <Building2 className="text-blue-500" size={32} />
                    </div>
                  </div>

                  <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">
                          Total Sections
                        </p>
                        <h3 className="text-2xl font-bold dark:text-gray-200">
                          {departmentOverview?.summary?.totalSections || 0}
                        </h3>
                      </div>
                      <Users className="text-green-500" size={32} />
                    </div>
                  </div>

                  <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">
                          Total Staff
                        </p>
                        <h3 className="text-2xl font-bold dark:text-gray-200">
                          {departmentOverview?.summary?.totalStaff || 0}
                        </h3>
                      </div>
                      <UserCheck className="text-purple-500" size={32} />
                    </div>
                  </div>

                  <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">HOD</p>
                        <h3 className="text-2xl font-bold dark:text-gray-200">
                          {departmentOverview?.summary?.hodCount || 0}
                        </h3>
                      </div>
                      <GraduationCap className="text-orange-500" size={32} />
                    </div>
                  </div>
                </div>
              )}

              {/* Batches and Sections */}
              {departmentOverview && !isLoading && (
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
                  <h3 className="text-lg font-semibold mb-4 dark:text-white">
                    Batches and Sections
                  </h3>
                  <div className="space-y-4">
                    {departmentOverview?.batches?.map((batch) => (
                      <div
                        key={batch._id}
                        className="border border-gray-200 dark:border-gray-700 rounded-lg p-4"
                      >
                        <h4 className="font-medium text-gray-900 dark:text-white mb-3">
                          {batch.batch_name} ({batch.sections?.length || 0}{" "}
                          sections)
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {batch.sections?.map((section) => (
                            <div
                              key={section._id}
                              className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3"
                            >
                              <h5 className="font-medium text-gray-800 dark:text-white mb-2">
                                {section.section_name}
                              </h5>

                              {/* Class Incharge */}
                              {section.classIncharge && (
                                <div className="mb-2">
                                  <p className="text-xs text-gray-500 dark:text-gray-400">
                                    Class Incharge:
                                  </p>
                                  <p className="text-sm text-gray-700 dark:text-gray-300">
                                    {section.classIncharge.staff_name} (
                                    {section.classIncharge.staff_id})
                                  </p>
                                </div>
                              )}

                              {/* Mentors */}
                              {section.mentors &&
                                section.mentors?.length > 0 && (
                                  <div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                      Mentors:
                                    </p>
                                    {section.mentors?.map((mentor) => (
                                      <p
                                        key={mentor._id}
                                        className="text-sm text-gray-700 dark:text-gray-300"
                                      >
                                        {mentor.staff_name} ({mentor.staff_id})
                                      </p>
                                    ))}
                                  </div>
                                )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Staff by Role */}
              {departmentOverview && !isLoading && (
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
                  <h3 className="text-lg font-semibold mb-4 dark:text-white">
                    Staff by Role
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {/* HOD */}
                    <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                      <h4 className="font-medium text-gray-900 dark:text-white mb-3">
                        HOD ({departmentOverview?.staffByRole?.hod?.length || 0}
                        )
                      </h4>
                      {departmentOverview?.staffByRole?.hod &&
                      departmentOverview.staffByRole.hod.length > 0 ? (
                        departmentOverview.staffByRole.hod.map((staff) => (
                          <div
                            key={staff._id}
                            className="flex items-center gap-2 mb-2"
                          >
                            <User className="text-gray-400" size={16} />
                            <span className="text-sm text-gray-600 dark:text-gray-300">
                              {staff.staff_name} ({staff.staff_id})
                            </span>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          No HOD assigned
                        </p>
                      )}
                    </div>

                    {/* Class Incharges */}
                    <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                      <h4 className="font-medium text-gray-900 dark:text-white mb-3">
                        Class Incharges (
                        {departmentOverview?.staffByRole?.classIncharges
                          ?.length || 0}
                        )
                      </h4>
                      {departmentOverview?.staffByRole?.classIncharges?.map(
                        (staff) => (
                          <div
                            key={staff._id}
                            className="flex items-center gap-2 mb-2"
                          >
                            <User className="text-gray-400" size={16} />
                            <span className="text-sm text-gray-600 dark:text-gray-300">
                              {staff.staff_name} ({staff.staff_id})
                            </span>
                          </div>
                        )
                      )}
                    </div>

                    {/* Mentors */}
                    <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                      <h4 className="font-medium text-gray-900 dark:text-white mb-3">
                        Mentors (
                        {departmentOverview?.staffByRole?.mentors?.length || 0})
                      </h4>
                      {departmentOverview?.staffByRole?.mentors?.map(
                        (staff) => (
                          <div
                            key={staff._id}
                            className="flex items-center gap-2 mb-2"
                          >
                            <User className="text-gray-400" size={16} />
                            <span className="text-sm text-gray-600 dark:text-gray-300">
                              {staff.staff_name} ({staff.staff_id})
                            </span>
                          </div>
                        )
                      )}
                    </div>

                    {/* PE Staff */}
                    <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                      <h4 className="font-medium text-gray-900 dark:text-white mb-3">
                        PE Staff (
                        {departmentOverview?.staffByRole?.peStaff?.length || 0})
                      </h4>
                      {departmentOverview?.staffByRole?.peStaff?.map(
                        (staff) => (
                          <div
                            key={staff._id}
                            className="flex items-center gap-2 mb-2"
                          >
                            <User className="text-gray-400" size={16} />
                            <span className="text-sm text-gray-600 dark:text-gray-300">
                              {staff.staff_name} ({staff.staff_id})
                            </span>
                          </div>
                        )
                      )}
                    </div>

                    {/* Other Staff */}
                    <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                      <h4 className="font-medium text-gray-900 dark:text-white mb-3">
                        Other Staff (
                        {departmentOverview?.staffByRole?.otherStaff?.length ||
                          0}
                        )
                      </h4>
                      {departmentOverview?.staffByRole?.otherStaff?.map(
                        (staff) => (
                          <div
                            key={staff._id}
                            className="flex items-center gap-2 mb-2"
                          >
                            <User className="text-gray-400" size={16} />
                            <span className="text-sm text-gray-600 dark:text-gray-300">
                              {staff.staff_name} ({staff.staff_id})
                            </span>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Error State */}
              {error && (
                <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg p-4">
                  <p className="text-red-600 dark:text-red-400">{error}</p>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* No Department Message */}
      {!currentUser?.departmentId && (
        <div className="bg-yellow-50 dark:bg-yellow-900/30 border border-yellow-200 dark:border-yellow-800 rounded-lg p-6">
          <div className="flex items-center gap-3">
            <Building2
              className="text-yellow-600 dark:text-yellow-400"
              size={24}
            />
            <div>
              <h3 className="text-lg font-medium text-yellow-800 dark:text-yellow-200">
                No Department Assigned
              </h3>
              <p className="text-yellow-700 dark:text-yellow-300 mt-1">
                You are not assigned to any department. Please contact your
                administrator.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Edit Staff Modal */}
      <Modal show={isEditModalOpen} onClose={handleCloseModal} size="lg">
        <ModalHeader>
          <div className="flex items-center gap-2">
            <User className="text-slate-600 dark:text-slate-400" size={20} />
            <span>Staff Details</span>
          </div>
        </ModalHeader>
        <ModalBody>
          {error && (
            <div className="mb-4 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
              <AlertCircle size={18} />
              {error}
            </div>
          )}
          {selectedStaff && (
            <div className="space-y-6">
              {/* Staff Basic Information */}
              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-4">
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">
                  Basic Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                      Staff Name
                    </p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {selectedStaff.staff_name}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                      Staff ID
                    </p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {selectedStaff.staff_id}
                    </p>
                  </div>
                  {selectedStaff.email && (
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                        Email
                      </p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {selectedStaff.email}
                      </p>
                    </div>
                  )}
                  {selectedStaff.phone && (
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                        Phone
                      </p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {selectedStaff.phone}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Staff Roles */}
              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-4">
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">
                  Roles
                </h3>
                <div className="flex flex-wrap gap-2">
                  {departmentOverview?.staffByRole?.hod?.some(
                    (s) => s._id === selectedStaff._id
                  ) && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300">
                      <GraduationCap size={14} className="mr-1" />
                      HOD
                    </span>
                  )}
                  {departmentOverview?.staffByRole?.classIncharges?.some(
                    (s) => s._id === selectedStaff._id
                  ) && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                      <UserCheck size={14} className="mr-1" />
                      Class Incharge
                    </span>
                  )}
                  {departmentOverview?.staffByRole?.mentors?.some(
                    (s) => s._id === selectedStaff._id
                  ) && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">
                      <Users size={14} className="mr-1" />
                      Mentor
                    </span>
                  )}
                  {departmentOverview?.staffByRole?.peStaff?.some(
                    (s) => s._id === selectedStaff._id
                  ) && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300">
                      PE Staff
                    </span>
                  )}
                  {departmentOverview?.staffByRole?.otherStaff?.some(
                    (s) => s._id === selectedStaff._id
                  ) && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300">
                      Other Staff
                    </span>
                  )}
                </div>
              </div>

              {/* Current Assignments */}
              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Current Assignments
                  </h3>
                  {getStaffAssignments(selectedStaff._id).length > 0 && (
                    <button
                      onClick={handleRemoveAssignment}
                      disabled={isAssigning}
                      className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-colors disabled:opacity-50"
                    >
                      <Minus size={14} />
                      Remove Assignment
                    </button>
                  )}
                </div>
                {getStaffAssignments(selectedStaff._id).length > 0 ? (
                  <div className="space-y-3">
                    {getStaffAssignments(selectedStaff._id).map(
                      (assignment, index) => (
                        <div
                          key={index}
                          className="bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg p-3"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <Building2 className="text-slate-500" size={16} />
                              <span className="text-sm font-medium text-gray-900 dark:text-white">
                                {assignment.batchName}
                              </span>
                            </div>
                          </div>
                          <div className="ml-6">
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                              Section: {assignment.sectionName}
                            </p>
                            <div className="flex flex-wrap gap-1 mt-2">
                              {assignment.roles.map((role, roleIndex) => (
                                <span
                                  key={roleIndex}
                                  className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                                    role === "Class Incharge"
                                      ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
                                      : "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                                  }`}
                                >
                                  {role === "Class Incharge" ? (
                                    <UserCheck size={12} className="mr-1" />
                                  ) : (
                                    <Users size={12} className="mr-1" />
                                  )}
                                  {role}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 dark:text-gray-400 italic">
                    No current assignments
                  </p>
                )}
              </div>

              {/* Assign Staff Section */}
              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Assign Staff
                  </h3>
                  <button
                    onClick={() => setShowAssignForm(!showAssignForm)}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                  >
                    {showAssignForm ? (
                      <>
                        <X size={14} />
                        Cancel
                      </>
                    ) : (
                      <>
                        <Plus size={14} />
                        Assign
                      </>
                    )}
                  </button>
                </div>

                {showAssignForm && (
                  <div className="space-y-4 bg-white dark:bg-slate-700 rounded-lg p-4 border border-slate-200 dark:border-slate-600">
                    {/* Batch Selection */}
                    <div>
                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Batch <span className="text-rose-400">*</span>
                      </label>
                      <select
                        value={assignmentForm.batchId}
                        onChange={(e) => handleBatchChange(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm px-3 py-2 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-slate-300 dark:focus:ring-slate-600"
                      >
                        <option value="">Select Batch</option>
                        {departmentOverview?.batches?.map((batch) => (
                          <option key={batch._id} value={batch._id}>
                            {batch.batch_name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Section Selection */}
                    {assignmentForm.batchId && (
                      <div>
                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Section <span className="text-rose-400">*</span>
                        </label>
                        <select
                          value={assignmentForm.sectionId}
                          onChange={(e) =>
                            setAssignmentForm({
                              ...assignmentForm,
                              sectionId: e.target.value,
                            })
                          }
                          className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm px-3 py-2 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-slate-300 dark:focus:ring-slate-600"
                        >
                          <option value="">Select Section</option>
                          {availableSections.map((section) => (
                            <option key={section._id} value={section._id}>
                              {section.section_name}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {/* Role Selection */}
                    {assignmentForm.sectionId && (
                      <div>
                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Role <span className="text-rose-400">*</span>
                        </label>
                        <select
                          value={assignmentForm.role}
                          onChange={(e) =>
                            setAssignmentForm({
                              ...assignmentForm,
                              role: e.target.value,
                            })
                          }
                          className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm px-3 py-2 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-slate-300 dark:focus:ring-slate-600"
                        >
                          <option value="">Select Role</option>
                          <option value="Class Incharge">Class Incharge</option>
                          <option value="Mentor">Mentor</option>
                        </select>
                      </div>
                    )}

                    {/* Assign Button */}
                    {assignmentForm.batchId &&
                      assignmentForm.sectionId &&
                      assignmentForm.role && (
                        <button
                          onClick={handleAssignStaff}
                          disabled={isAssigning}
                          className="w-full bg-slate-700 dark:bg-slate-600 hover:bg-slate-600 dark:hover:bg-slate-500 text-white py-2 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                          {isAssigning ? (
                            <ScaleLoader color="white" height={15} />
                          ) : (
                            <>
                              <Plus size={16} />
                              Assign Staff
                            </>
                          )}
                        </button>
                      )}
                  </div>
                )}
              </div>
            </div>
          )}
        </ModalBody>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        show={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setStaffToDelete(null);
          setError(null);
        }}
        size="md"
      >
        <ModalHeader>
          <div className="flex items-center gap-2">
            <AlertCircle className="text-rose-500" size={20} />
            <span>Confirm Delete</span>
          </div>
        </ModalHeader>
        <ModalBody>
          <div className="space-y-4">
            {error && (
              <div className="bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
                <AlertCircle size={18} />
                {error}
              </div>
            )}
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-gray-900 dark:text-white">
                {staffToDelete?.staff_name}
              </span>
              ? This action cannot be undone.
            </p>
            {staffToDelete &&
              getStaffAssignments(staffToDelete._id).length > 0 && (
                <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3">
                  <p className="text-xs text-amber-700 dark:text-amber-300">
                    <AlertCircle size={14} className="inline mr-1" />
                    This staff member has active assignments that will also be
                    removed.
                  </p>
                </div>
              )}
          </div>
        </ModalBody>
        <ModalFooter>
          <Button
            color="failure"
            onClick={handleConfirmDelete}
            disabled={isDeleting}
            className="bg-rose-600 hover:bg-rose-700"
          >
            {isDeleting ? (
              <ScaleLoader color="white" height={15} />
            ) : (
              "Delete Staff"
            )}
          </Button>
          <Button
            color="gray"
            onClick={() => {
              setIsDeleteModalOpen(false);
              setStaffToDelete(null);
              setError(null);
            }}
            disabled={isDeleting}
          >
            Cancel
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
};

export default DepartmentStaffManagement;
