import { useState, useEffect } from "react";
import { useFetchDepartments } from "../../../../hooks/useFetchData";
import { Users, Trash2, PlusCircle, Search, Edit } from "lucide-react";
import { toast } from "react-hot-toast";
import { Modal } from "flowbite-react";

const ManageStudents = () => {
  const departments = useFetchDepartments();
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [selectedSection, setSelectedSection] = useState(null);
  const [batches, setBatches] = useState([]);
  const [sections, setSections] = useState([]);
  const [students, setStudents] = useState([]);
  const [mentors, setMentors] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [alertMessage, setAlertMessage] = useState("");

  // Form state for adding new student
  const [newStudent, setNewStudent] = useState({
    roll_no: "",
    register_no: "",
    name: "",
    email: "",
    phone: "",
    parent_phone: "",
    mentorId: "",
    status: "active",
  });

  // Form state for editing student
  const [editStudent, setEditStudent] = useState({
    roll_no: "",
    register_no: "",
    name: "",
    email: "",
    phone: "",
    parent_phone: "",
    mentorId: "",
    status: "active",
  });

  // Fetch batches when department is selected
  useEffect(() => {
    if (selectedDepartment) {
      fetchBatches(selectedDepartment._id);
    } else {
      setBatches([]);
      setSelectedBatch(null);
      setSections([]);
      setSelectedSection(null);
      setStudents([]);
    }
  }, [selectedDepartment]);

  // Fetch sections when batch is selected
  useEffect(() => {
    if (selectedBatch) {
      fetchSections(selectedBatch._id);
    } else {
      setSections([]);
      setSelectedSection(null);
      setStudents([]);
    }
  }, [selectedBatch]);

  // Fetch students when section is selected
  useEffect(() => {
    if (selectedSection) {
      fetchStudents(selectedSection._id);
      fetchMentors(selectedSection._id);
    } else {
      setStudents([]);
    }
  }, [selectedSection]);

  // Auto-hide alert messages
  useEffect(() => {
    if (alertMessage) {
      const timer = setTimeout(() => {
        setAlertMessage("");
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [alertMessage]);

  const fetchBatches = async (departmentId) => {
    try {
      setIsFetching(true);
      const response = await fetch(`/api/departments/${departmentId}/batches`);
      if (!response.ok) {
        throw new Error("Failed to fetch batches");
      }
      const data = await response.json();
      setBatches(data.sort((b, a) => a.batch_name.localeCompare(b.batch_name)));
    } catch (error) {
      console.error("Error fetching batches:", error);
      toast.error("Failed to fetch batches");
    } finally {
      setIsFetching(false);
    }
  };

  const fetchSections = async (batchId) => {
    try {
      setIsFetching(true);
      const response = await fetch(`/api/batches/${batchId}/sections`);
      if (!response.ok) {
        throw new Error("Failed to fetch sections");
      }
      const data = await response.json();
      setSections(
        data.sort((a, b) => a.section_name.localeCompare(b.section_name))
      );
    } catch (error) {
      console.error("Error fetching sections:", error);
      toast.error("Failed to fetch sections");
    } finally {
      setIsFetching(false);
    }
  };

  const fetchStudents = async (sectionId) => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/user/students/section/${sectionId}`);
      if (!response.ok) {
        throw new Error("Failed to fetch students");
      }
      const data = await response.json();
      setStudents(data.students || []);
    } catch (error) {
      console.error("Error fetching students:", error);
      toast.error("Failed to fetch students");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchMentors = async (sectionId) => {
    try {
      const response = await fetch(`/api/sections/${sectionId}/mentors`);
      if (!response.ok) {
        throw new Error("Failed to fetch mentors");
      }
      const data = await response.json();
      setMentors(data || []);
    } catch (error) {
      console.error("Error fetching mentors:", error);
    }
  };

  const handleDepartmentSelect = (department) => {
    setSelectedDepartment(department);
    setSelectedBatch(null);
    setSelectedSection(null);
    setStudents([]);
  };

  const handleBatchSelect = (batch) => {
    setSelectedBatch(batch);
    setSelectedSection(null);
    setStudents([]);
  };

  const handleSectionSelect = (section) => {
    setSelectedSection(section);
  };

  const handleCloseModal = () => {
    setShowAddForm(false);
    setShowEditForm(false);
    setEditingStudent(null);
    setAlertMessage("");
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewStudent((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleEditInputChange = (e) => {
    const { name, value } = e.target;
    setEditStudent((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleEditStudent = (student) => {
    setEditingStudent(student);
    setEditStudent({
      roll_no: student.roll_no || "",
      register_no: student.register_no || "",
      name: student.name || "",
      email: student.email || "",
      phone: student.phone || "",
      parent_phone: student.parent_phone || "",
      mentorId: student.mentorId?._id || "",
      status: student.status || "active",
    });
    setShowEditForm(true);
    setShowAddForm(false);
  };

  const handleUpdateStudent = async (e) => {
    e.preventDefault();

    if (
      !editStudent.roll_no ||
      !editStudent.register_no ||
      !editStudent.name ||
      !editStudent.email ||
      !editStudent.phone
    ) {
      setAlertMessage("Please fill in all required fields");
      return;
    }

    try {
      const studentData = {
        roll_no: editStudent.roll_no.trim(),
        register_no: editStudent.register_no.trim(),
        name: editStudent.name.trim(),
        email: editStudent.email.trim(),
        phone: editStudent.phone.trim(),
        parent_phone: editStudent.parent_phone?.trim() || "",
        mentorId: editStudent.mentorId || null,
        status: editStudent.status || "active",
      };

      const response = await fetch(`/api/user/students/${editingStudent._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(studentData),
      });

      const data = await response.json();

      if (response.ok) {
        setAlertMessage("Student updated successfully");
        handleCloseModal();
        // Refresh students list
        if (selectedSection) {
          fetchStudents(selectedSection._id);
        }
        toast.success("Student updated successfully");
      } else {
        setAlertMessage(data.message || "Failed to update student");
        toast.error(data.message || "Failed to update student");
      }
    } catch (error) {
      console.error("Error updating student:", error);
      setAlertMessage("Failed to update student");
      toast.error("Failed to update student");
    }
  };

  const handleAddStudent = async (e) => {
    e.preventDefault();

    if (
      !newStudent.roll_no ||
      !newStudent.register_no ||
      !newStudent.name ||
      !newStudent.email ||
      !newStudent.phone ||
      !selectedDepartment ||
      !selectedBatch ||
      !selectedSection
    ) {
      setAlertMessage("Please fill in all required fields");
      return;
    }

    try {
      const studentData = {
        roll_no: newStudent.roll_no.trim(),
        register_no: newStudent.register_no.trim(),
        name: newStudent.name.trim(),
        email: newStudent.email.trim(),
        phone: newStudent.phone.trim(),
        parent_phone: newStudent.parent_phone?.trim() || "",
        departmentId: selectedDepartment._id,
        batchId: selectedBatch._id,
        sectionId: selectedSection._id,
        section_name: selectedSection.section_name,
        mentorId: newStudent.mentorId || null,
        status: newStudent.status || "active",
      };

      const response = await fetch("/api/user/students", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(studentData),
      });

      const data = await response.json();

      if (response.ok) {
        setAlertMessage("Student added successfully");
        setNewStudent({
          roll_no: "",
          register_no: "",
          name: "",
          email: "",
          phone: "",
          parent_phone: "",
          mentorId: "",
          status: "active",
        });
        handleCloseModal();
        // Refresh students list
        if (selectedSection) {
          fetchStudents(selectedSection._id);
        }
        toast.success("Student added successfully");
      } else {
        setAlertMessage(data.message || "Failed to add student");
        toast.error(data.message || "Failed to add student");
      }
    } catch (error) {
      console.error("Error adding student:", error);
      setAlertMessage("Failed to add student");
      toast.error("Failed to add student");
    }
  };

  const handleDeleteStudent = async (studentId) => {
    if (!window.confirm("Are you sure you want to delete this student?")) {
      return;
    }

    try {
      const response = await fetch(`/api/user/students/${studentId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setAlertMessage("Student deleted successfully");
        toast.success("Student deleted successfully");
        // Refresh students list
        if (selectedSection) {
          fetchStudents(selectedSection._id);
        }
      } else {
        const data = await response.json();
        setAlertMessage(data.message || "Failed to delete student");
        toast.error(data.message || "Failed to delete student");
      }
    } catch (error) {
      console.error("Error deleting student:", error);
      setAlertMessage("Failed to delete student");
      toast.error("Failed to delete student");
    }
  };

  // Filter students based on search term
  const filteredStudents = students.filter((student) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      student.name?.toLowerCase().includes(searchLower) ||
      student.roll_no?.toLowerCase().includes(searchLower) ||
      student.register_no?.toLowerCase().includes(searchLower) ||
      student.email?.toLowerCase().includes(searchLower)
    );
  });

  return (
    <div className="space-y-6">
      {/* Edit Student Modal */}
      <Modal
        show={showEditForm && editingStudent}
        onClose={handleCloseModal}
        size="4xl"
      >
        <Modal.Header>
          <h3 className="text-xl font-semibold dark:text-white">
            Edit Student
          </h3>
        </Modal.Header>
        <Modal.Body>
          {editingStudent && (
            <form onSubmit={handleUpdateStudent} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Roll Number *
                  </label>
                  <input
                    type="text"
                    name="roll_no"
                    value={editStudent.roll_no}
                    onChange={handleEditInputChange}
                    placeholder="Enter roll number"
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Register Number *
                  </label>
                  <input
                    type="text"
                    name="register_no"
                    value={editStudent.register_no}
                    onChange={handleEditInputChange}
                    placeholder="Enter register number"
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={editStudent.name}
                    onChange={handleEditInputChange}
                    placeholder="Enter student name"
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={editStudent.email}
                    onChange={handleEditInputChange}
                    placeholder="Enter email"
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Phone *
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={editStudent.phone}
                    onChange={handleEditInputChange}
                    placeholder="Enter phone number"
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Parent Phone
                  </label>
                  <input
                    type="tel"
                    name="parent_phone"
                    value={editStudent.parent_phone}
                    onChange={handleEditInputChange}
                    placeholder="Enter parent phone number"
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Mentor
                  </label>
                  <select
                    name="mentorId"
                    value={editStudent.mentorId}
                    onChange={handleEditInputChange}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                  >
                    <option value="">Select Mentor (Optional)</option>
                    {mentors.map((mentor) => (
                      <option key={mentor._id} value={mentor._id}>
                        {mentor.staff_name} ({mentor.staff_id})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Status
                  </label>
                  <select
                    name="status"
                    value={editStudent.status}
                    onChange={handleEditInputChange}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                  >
                    <option value="active">Active</option>
                    <option value="pending">Pending</option>
                  </select>
                </div>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  <strong>Department:</strong>{" "}
                  {editingStudent?.departmentId?.dept_name ||
                    selectedDepartment?.dept_name}{" "}
                  (
                  {editingStudent?.departmentId?.dept_acronym ||
                    selectedDepartment?.dept_acronym}
                  )
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  <strong>Batch:</strong>{" "}
                  {editingStudent?.batchId?.batch_name ||
                    selectedBatch?.batch_name}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  <strong>Section:</strong>{" "}
                  {editingStudent?.sectionId?.section_name ||
                    editingStudent?.section_name ||
                    selectedSection?.section_name}
                </p>
              </div>

              {alertMessage && (
                <div
                  className={`p-3 rounded-lg ${
                    alertMessage.includes("successfully")
                      ? "bg-green-50 text-green-700 border border-green-200 dark:bg-green-900/20 dark:text-green-300"
                      : "bg-red-50 text-red-700 border border-red-200 dark:bg-red-900/20 dark:text-red-300"
                  }`}
                >
                  {alertMessage}
                </div>
              )}

              <div className="flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors"
                >
                  Update Student
                </button>
              </div>
            </form>
          )}
        </Modal.Body>
      </Modal>

      {/* Add Student Modal */}
      <Modal
        show={showAddForm && selectedSection}
        onClose={handleCloseModal}
        size="4xl"
      >
        <Modal.Header>
          <h3 className="text-xl font-semibold dark:text-white">
            Add New Student
          </h3>
        </Modal.Header>
        <Modal.Body>
          <form onSubmit={handleAddStudent} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Roll Number *
                </label>
                <input
                  type="text"
                  name="roll_no"
                  value={newStudent.roll_no}
                  onChange={handleInputChange}
                  placeholder="Enter roll number"
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Register Number *
                </label>
                <input
                  type="text"
                  name="register_no"
                  value={newStudent.register_no}
                  onChange={handleInputChange}
                  placeholder="Enter register number"
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={newStudent.name}
                  onChange={handleInputChange}
                  placeholder="Enter student name"
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Email *
                </label>
                <input
                  type="email"
                  name="email"
                  value={newStudent.email}
                  onChange={handleInputChange}
                  placeholder="Enter email"
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Phone *
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={newStudent.phone}
                  onChange={handleInputChange}
                  placeholder="Enter phone number"
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Parent Phone
                </label>
                <input
                  type="tel"
                  name="parent_phone"
                  value={newStudent.parent_phone}
                  onChange={handleInputChange}
                  placeholder="Enter parent phone number"
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Mentor
                </label>
                <select
                  name="mentorId"
                  value={newStudent.mentorId}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                >
                  <option value="">Select Mentor (Optional)</option>
                  {mentors.map((mentor) => (
                    <option key={mentor._id} value={mentor._id}>
                      {mentor.staff_name} ({mentor.staff_id})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Status
                </label>
                <select
                  name="status"
                  value={newStudent.status}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                >
                  <option value="active">Active</option>
                  <option value="pending">Pending</option>
                </select>
              </div>
            </div>

            <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
              <p className="text-sm text-gray-600 dark:text-gray-300">
                <strong>Department:</strong> {selectedDepartment?.dept_name} (
                {selectedDepartment?.dept_acronym})
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                <strong>Batch:</strong> {selectedBatch?.batch_name}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                <strong>Section:</strong> {selectedSection?.section_name}
              </p>
            </div>

            {alertMessage && (
              <div
                className={`p-3 rounded-lg ${
                  alertMessage.includes("successfully")
                    ? "bg-green-50 text-green-700 border border-green-200 dark:bg-green-900/20 dark:text-green-300"
                    : "bg-red-50 text-red-700 border border-red-200 dark:bg-red-900/20 dark:text-red-300"
                }`}
              >
                {alertMessage}
              </div>
            )}

            <div className="flex gap-3 justify-end">
              <button
                type="button"
                onClick={handleCloseModal}
                className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors"
              >
                Add Student
              </button>
            </div>
          </form>
        </Modal.Body>
      </Modal>

      {/* Selection Form */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold mb-4 dark:text-white">
            Select Department, Batch & Section
          </h2>
          {selectedSection && (
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="flex items-center gap-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
            >
              <PlusCircle size={18} />
              Add Student
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Department Dropdown */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Department *
            </label>
            <select
              value={selectedDepartment?._id || ""}
              onChange={(e) => {
                const dept = departments.find((d) => d._id === e.target.value);
                handleDepartmentSelect(dept || null);
              }}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
            >
              <option value="">Select Department</option>
              {departments.map((dept) => (
                <option key={dept._id} value={dept._id}>
                  {dept.dept_acronym} - {dept.dept_name}
                </option>
              ))}
            </select>
          </div>

          {/* Batch Dropdown */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Batch *
            </label>
            <select
              value={selectedBatch?._id || ""}
              onChange={(e) => {
                const batch = batches.find((b) => b._id === e.target.value);
                handleBatchSelect(batch || null);
              }}
              disabled={!selectedDepartment || isFetching}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <option value="">
                {isFetching
                  ? "Loading..."
                  : !selectedDepartment
                  ? "Select Department First"
                  : "Select Batch"}
              </option>
              {batches.map((batch) => (
                <option key={batch._id} value={batch._id}>
                  {batch.batch_name}
                </option>
              ))}
            </select>
          </div>

          {/* Section Dropdown */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Section *
            </label>
            <select
              value={selectedSection?._id || ""}
              onChange={(e) => {
                const section = sections.find((s) => s._id === e.target.value);
                handleSectionSelect(section || null);
              }}
              disabled={!selectedBatch || isFetching}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <option value="">
                {isFetching
                  ? "Loading..."
                  : !selectedBatch
                  ? "Select Batch First"
                  : "Select Section"}
              </option>
              {sections.map((section) => (
                <option key={section._id} value={section._id}>
                  Section {section.section_name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Students List */}
      {selectedSection && (
        <>
          {/* Search */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={18}
              />
              <input
                type="text"
                placeholder="Search students by name, roll number, register number, or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
              />
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-semibold dark:text-white">
                  Students - Section {selectedSection.section_name}
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  {selectedDepartment.dept_acronym} - {selectedBatch.batch_name}
                </p>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <Users size={18} />
                {filteredStudents.length} student
                {filteredStudents.length !== 1 ? "s" : ""}
              </div>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center p-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                <span className="ml-3 text-gray-600 dark:text-gray-400">
                  Loading students...
                </span>
              </div>
            ) : filteredStudents.length === 0 ? (
              <div className="text-center py-8">
                <Users className="mx-auto text-gray-400" size={48} />
                <p className="text-gray-600 dark:text-gray-400 mt-2">
                  {searchTerm
                    ? "No students found matching your search"
                    : "No students found in this section"}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b dark:border-gray-700">
                      <th className="text-left py-3 px-4 font-semibold text-gray-700 dark:text-gray-300">
                        Roll / Register No
                      </th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700 dark:text-gray-300">
                        Name
                      </th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700 dark:text-gray-300">
                        Email
                      </th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700 dark:text-gray-300">
                        Phone
                      </th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700 dark:text-gray-300">
                        Mentor
                      </th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700 dark:text-gray-300">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.map((student) => (
                      <tr
                        key={student._id}
                        className="border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
                      >
                        <td className="py-3 px-4 text-sm text-gray-900 dark:text-white">
                          {student.roll_no}
                          <span className="text-gray-400 text-sm block">
                            {student.register_no}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-900 dark:text-white">
                          {student.name}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-900 dark:text-white">
                          {student.email}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-900 dark:text-white">
                          {student.phone}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-900 dark:text-white">
                          {student.mentorId?.staff_name || "N/A"}
                        </td>
                        <td className="py-3 px-4">
                          <button
                            onClick={() => handleDeleteStudent(student._id)}
                            className="p-2 text-red-500 hover:bg-red-100 rounded-full transition-colors dark:hover:bg-red-900/20"
                            title="Delete student"
                          >
                            <Trash2 size={16} />
                          </button>
                          <button
                            onClick={() => handleEditStudent(student)}
                            className="p-2 text-blue-500 hover:bg-blue-100 rounded-full transition-colors dark:hover:bg-blue-900/20"
                            title="Edit student"
                          >
                            <Edit size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default ManageStudents;
