import { useState, useEffect } from "react";
import { useFetchDepartments } from "../../../../hooks/useFetchData";
import {
  Building2,
  Users,
  Trash2,
  PlusCircle,
  Mail,
  Phone,
  IdCard,
  Search,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { Modal } from "flowbite-react";

const ManageSupportStaffs = () => {
  const departments = useFetchDepartments();
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [supportStaff, setSupportStaff] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterDepartment, setFilterDepartment] = useState("all");

  // Form state for adding new support staff
  const [newStaff, setNewStaff] = useState({
    staff_id: "",
    staff_name: "",
    staff_mail: "",
    staff_phone: "",
    staff_handle_dept: "",
  });

  const [alertMessage, setAlertMessage] = useState("");

  // Fetch support staff based on selected department
  useEffect(() => {
    if (selectedDepartment) {
      fetchSupportStaffByDepartment(selectedDepartment._id);
    } else {
      fetchAllSupportStaff();
    }
  }, [selectedDepartment]);

  // Auto-hide alert messages
  useEffect(() => {
    if (alertMessage) {
      const timer = setTimeout(() => {
        setAlertMessage("");
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [alertMessage]);

  const fetchAllSupportStaff = async () => {
    try {
      setIsLoading(true);
      const response = await fetch("/api/user/support-staff");
      if (!response.ok) {
        throw new Error("Failed to fetch support staff");
      }
      const data = await response.json();
      setSupportStaff(data.staff);
    } catch (error) {
      console.error("Error fetching support staff:", error);
      toast.error("Failed to fetch support staff");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchSupportStaffByDepartment = async (departmentId) => {
    try {
      setIsLoading(true);
      const response = await fetch(
        `/api/user/support-staff/department/${departmentId}`
      );
      if (!response.ok) {
        throw new Error("Failed to fetch support staff");
      }
      const data = await response.json();
      setSupportStaff(data.staff);
    } catch (error) {
      console.error("Error fetching support staff:", error);
      toast.error("Failed to fetch support staff");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCloseModal = () => {
    setShowAddForm(false);
    setAlertMessage("");
  };

  const handleDepartmentSelect = (department) => {
    setSelectedDepartment(department);
    setFilterDepartment(department._id);
  };

  const handleAddStaff = async (e) => {
    e.preventDefault();

    if (
      !newStaff.staff_id ||
      !newStaff.staff_name ||
      !newStaff.staff_handle_dept
    ) {
      setAlertMessage("Please fill in all required fields");
      return;
    }

    try {
      const response = await fetch("/api/user/support-staff", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newStaff),
      });

      const data = await response.json();

      if (response.ok) {
        setAlertMessage("Support staff added successfully");
        setNewStaff({
          staff_id: "",
          staff_name: "",
          staff_mail: "",
          staff_phone: "",
          staff_handle_dept: "",
        });
        handleCloseModal();

        // Refresh the staff list
        if (selectedDepartment) {
          fetchSupportStaffByDepartment(selectedDepartment._id);
        } else {
          fetchAllSupportStaff();
        }
        toast.success("Support staff added successfully");
      } else {
        setAlertMessage(data.message || "Failed to add support staff");
        toast.error(data.message || "Failed to add support staff");
      }
    } catch (error) {
      console.error("Error adding support staff:", error);
      setAlertMessage("Failed to add support staff");
      toast.error("Failed to add support staff");
    }
  };

  const handleDeleteStaff = async (staffId) => {
    if (
      !window.confirm("Are you sure you want to delete this support staff?")
    ) {
      return;
    }

    try {
      const response = await fetch(`/api/user/support-staff/${staffId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setAlertMessage("Support staff deleted successfully");
        // Refresh the staff list
        if (selectedDepartment) {
          fetchSupportStaffByDepartment(selectedDepartment._id);
        } else {
          fetchAllSupportStaff();
        }
      } else {
        const data = await response.json();
        setAlertMessage(data.message || "Failed to delete support staff");
      }
    } catch (error) {
      console.error("Error deleting support staff:", error);
      setAlertMessage("Failed to delete support staff");
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewStaff((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Filter support staff based on search term and department filter
  const filteredStaff = supportStaff.filter((staff) => {
    const matchesSearch =
      staff.staff_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      staff.staff_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (staff.staff_mail &&
        staff.staff_mail.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesDepartment =
      filterDepartment === "all" ||
      staff.staff_handle_dept._id === filterDepartment;

    return matchesSearch && matchesDepartment;
  });

  return (
    <div className="space-y-6">
      {/* Add Staff Modal */}
      <Modal show={showAddForm} onClose={handleCloseModal} size="4xl">
        <Modal.Header>
          <h3 className="text-xl font-semibold dark:text-white">
            Add New Support Staff
          </h3>
        </Modal.Header>
        <Modal.Body>
          <form onSubmit={handleAddStaff} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Staff ID *
                </label>
                <input
                  type="text"
                  name="staff_id"
                  value={newStaff.staff_id}
                  onChange={handleInputChange}
                  placeholder="Enter staff ID"
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Staff Name *
                </label>
                <input
                  type="text"
                  name="staff_name"
                  value={newStaff.staff_name}
                  onChange={handleInputChange}
                  placeholder="Enter staff name"
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  name="staff_mail"
                  value={newStaff.staff_mail}
                  onChange={handleInputChange}
                  placeholder="Enter email"
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Phone
                </label>
                <input
                  type="tel"
                  name="staff_phone"
                  value={newStaff.staff_phone}
                  onChange={handleInputChange}
                  placeholder="Enter phone number"
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Department *
                </label>
                <select
                  name="staff_handle_dept"
                  value={newStaff.staff_handle_dept}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                  required
                >
                  <option value="">Select Department</option>
                  {departments.map((dept) => (
                    <option key={dept._id} value={dept._id}>
                      {dept.dept_name} ({dept.dept_acronym})
                    </option>
                  ))}
                </select>
              </div>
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
                Add Staff
              </button>
            </div>
          </form>
        </Modal.Body>
      </Modal>

      {/* Department Selection */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold mb-4 dark:text-white">
            Departments
          </h2>

          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
          >
            <PlusCircle size={18} />
            Add Support Staff
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div
            onClick={() => setSelectedDepartment(null)}
            className={`p-4 rounded-lg cursor-pointer transition-colors ${
              selectedDepartment === null
                ? "bg-blue-50 border-l-4 border-blue-500 dark:bg-gray-700"
                : "bg-gray-50 hover:bg-gray-100 dark:bg-gray-700 dark:hover:bg-gray-600"
            }`}
          >
            <div className="flex items-center gap-3">
              <Building2 className="text-blue-500" size={24} />
              <div>
                <h3 className="font-medium">All Departments</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  View all support staff
                </p>
              </div>
            </div>
          </div>
          {departments.map((dept) => (
            <div
              key={dept._id}
              onClick={() => handleDepartmentSelect(dept)}
              className={`p-4 rounded-lg cursor-pointer transition-colors ${
                selectedDepartment === dept
                  ? "bg-blue-50 border-l-4 border-blue-500 dark:bg-gray-700"
                  : "bg-gray-50 hover:bg-gray-100 dark:bg-gray-700 dark:hover:bg-gray-600"
              }`}
            >
              <div className="flex items-center gap-3">
                <Building2 className="text-blue-500" size={24} />
                <div>
                  <h3 className="font-medium">{dept.dept_acronym}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {dept.dept_name}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Search and Filter */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={18}
              />
              <input
                type="text"
                placeholder="Search support staff..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <select
              value={filterDepartment}
              onChange={(e) => setFilterDepartment(e.target.value)}
              className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
            >
              <option value="all">All Departments</option>
              {departments.map((dept) => (
                <option key={dept._id} value={dept._id}>
                  {dept.dept_name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Support Staff List */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold dark:text-white">
            {selectedDepartment
              ? `${selectedDepartment.dept_name} Support Staff`
              : "All Support Staff"}
          </h2>
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <Users size={18} />
            {filteredStaff.length} staff member
            {filteredStaff.length !== 1 ? "s" : ""}
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center p-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            <span className="ml-3 text-gray-600">Loading support staff...</span>
          </div>
        ) : filteredStaff.length === 0 ? (
          <div className="text-center py-8">
            <Users className="mx-auto text-gray-400" size={48} />
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              No support staff found
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredStaff.map((staff) => (
              <div
                key={staff._id}
                className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <IdCard className="text-blue-500" size={18} />
                      <span className="font-medium text-gray-900 dark:text-white">
                        {staff.staff_name}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                      ID: {staff.staff_id}
                    </p>
                    {staff.staff_mail && (
                      <div className="flex items-center gap-2 mb-1">
                        <Mail className="text-gray-400" size={14} />
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          {staff.staff_mail}
                        </span>
                      </div>
                    )}
                    {staff.staff_phone && (
                      <div className="flex items-center gap-2 mb-1">
                        <Phone className="text-gray-400" size={14} />
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          {staff.staff_phone}
                        </span>
                      </div>
                    )}
                    <div className="mt-2">
                      <span className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                        {staff.staff_handle_dept?.dept_name || "No Department"}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteStaff(staff._id)}
                    className="p-2 text-red-500 hover:bg-red-100 rounded-full transition-colors"
                    title="Delete staff"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageSupportStaffs;
