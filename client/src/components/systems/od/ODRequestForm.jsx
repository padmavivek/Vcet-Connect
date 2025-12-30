import { useEffect, useState } from "react";
import { Checkbox, Tabs } from "flowbite-react";
import { useSelector } from "react-redux";
import { ScaleLoader } from "react-spinners";
import {
  Calendar,
  MapPin,
  Building2,
  FileText,
  AlertCircle,
  Trophy,
  ChevronRight,
  ArrowRightIcon,
} from "lucide-react";

// Custom tab theme with mild colors
const customTabTheme = {
  base: "flex flex-col gap-2",
  tablist: {
    base: "flex text-center",
    styles: {
      default: "flex-wrap -mb-px",
    },
    tabitem: {
      base: "flex items-center justify-center p-4 rounded-t-lg text-sm font-medium first:ml-0 disabled:cursor-not-allowed disabled:text-slate-400 disabled:dark:text-slate-500 focus:outline-none",
      styles: {
        default: {
          base: "rounded-t-lg",
          active: {
            on: "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-b-2 border-slate-600 dark:border-slate-400",
            off: "text-slate-500 hover:bg-slate-50 hover:text-slate-600 dark:hover:bg-slate-800 dark:text-slate-400",
          },
        },
      },
    },
  },
  tabpanel: "py-3",
};

export default function ODRequestForm({ setTab, mentor, classIncharge }) {
  const { currentUser } = useSelector((state) => state.user);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [errors, setErrors] = useState({});
  const [selectedEventType, setSelectedEventType] = useState({
    paperPresentation: false,
    projectPresentation: false,
    otherEvent: false,
  });

  const [activeTab, setActiveTab] = useState("Internal OD");

  // Initialize form data with common fields
  const initialFormData = {
    name: currentUser.name,
    parent_phone: currentUser.parent_phone,
    email: currentUser.email,
    studentId:
      currentUser.userType === "Staff" ? currentUser.userId : currentUser.id,
    userType: currentUser.userType,
    rollNo:
      currentUser.userType === "Staff" ? currentUser.id : currentUser.roll_no,
    regNo: currentUser.register_no,
    batchId: currentUser.batchId,
    sectionId: currentUser.sectionId,
    section_name: currentUser.section_name,
    departmentId: currentUser.departmentId,
    classInchargeId: classIncharge._id,
    mentorId: mentor._id,
    odType: "Internal",
    startDate: "",
    endDate: "",
    noOfDays: 0,
  };

  // Initialize form data with additional fields for External OD
  const externalFormData = {
    ...initialFormData,
    odType: "External",
    collegeName: "",
    city: "",
    eventName: "",
    programName: "",
    paperTitle: "",
    projectTitle: "",
    eventDetails: "",
  };

  const [formData, setFormData] = useState(initialFormData);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleEventTypeChange = (type) => {
    setSelectedEventType((prev) => {
      const newState = { ...prev, [type]: !prev[type] };
      return newState;
    });
  };

  // Reset form when switching tabs
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setErrors({}); // Clear all errors
    setErrorMessage(null);

    // Reset form data based on tab
    if (tab === "Internal OD") {
      setFormData({
        ...initialFormData,
        odType: "Internal",
      });
    } else {
      setFormData({
        ...externalFormData,
        odType: "External",
      });
      setSelectedEventType({
        paperPresentation: false,
        projectPresentation: false,
        otherEvent: false,
      });
    }
  };

  const calculateDays = () => {
    const { startDate, endDate } = formData;

    if (!startDate || !endDate) return;

    const start = new Date(startDate);
    const end = new Date(endDate);

    let totalDays = 0;
    let isSecondSaturdayInRange = false;

    // Ensure startDate is not after endDate
    if (start > end) {
      console.error("Start date must not be after end date");
      return;
    }

    for (
      let date = new Date(start);
      date <= end;
      date.setDate(date.getDate() + 1)
    ) {
      const dayOfWeek = date.getDay();

      // Exclude Sundays (0)
      if (dayOfWeek !== 0) {
        totalDays++;
      }

      // Check for the second Saturday
      if (dayOfWeek === 6) {
        // Saturday
        const firstDayOfMonth = new Date(
          date.getFullYear(),
          date.getMonth(),
          1
        );
        const firstSaturday = new Date(firstDayOfMonth);
        firstSaturday.setDate(1 + ((6 - firstDayOfMonth.getDay() + 7) % 7));

        // Find the second Saturday of the month
        const secondSaturday = new Date(firstSaturday);
        secondSaturday.setDate(firstSaturday.getDate() + 7);

        if (
          date.getDate() === secondSaturday.getDate() &&
          date.getMonth() === secondSaturday.getMonth()
        ) {
          isSecondSaturdayInRange = true;
        }
      }
    }

    // If the leave range includes the second Saturday, don't count it
    if (isSecondSaturdayInRange) {
      totalDays--;
    }

    setFormData((prev) => ({
      ...prev,
      noOfDays: totalDays,
    }));
  };

  useEffect(() => {
    calculateDays();
  }, [formData.startDate, formData.endDate]);

  const validateForm = () => {
    const newErrors = {};
    const currentDate = new Date().toISOString().split("T")[0];

    // Common validations for both Internal and External OD
    if (!formData.startDate) {
      newErrors.startDate = "Start date is required";
    } else if (formData.startDate < currentDate) {
      newErrors.startDate = "Start date cannot be in the past";
    }

    if (!formData.endDate) {
      newErrors.endDate = "End date is required";
    } else if (formData.endDate < formData.startDate) {
      newErrors.endDate = "End date must be after start date";
    }

    // Internal OD specific validations
    if (activeTab === "Internal OD") {
      if (!formData.reason) {
        newErrors.reason = "Reason is required";
      } else if (formData.reason.length > 200) {
        newErrors.reason = "Reason must be less than 200 characters";
      }
    }

    // External OD specific validations
    if (activeTab === "External OD") {
      if (!formData.collegeName) {
        newErrors.collegeName = "College/Company name is required";
      }
      if (!formData.city) {
        newErrors.city = "City is required";
      }
      if (!formData.eventName) {
        newErrors.eventName = "Event name is required";
      }

      // Check if at least one event type is selected
      const hasEventType = Object.values(selectedEventType).some(
        (value) => value
      );
      if (!hasEventType) {
        newErrors.eventType = "Please select at least one event type";
      }

      // Validate based on selected event types
      if (selectedEventType.paperPresentation && !formData.paperTitle) {
        newErrors.paperTitle = "Paper title is required";
      }
      if (selectedEventType.projectPresentation && !formData.projectTitle) {
        newErrors.projectTitle = "Project title is required";
      }
      if (selectedEventType.otherEvent && !formData.eventDetails) {
        newErrors.eventDetails = "Event details are required";
      }
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formErrors = validateForm();
    setErrors(formErrors);

    if (Object.keys(formErrors).length > 0) {
      return;
    }

    try {
      setLoading(true);
      setErrorMessage(null);

      const requestBody = {
        ...formData,
        mentorId:
          formData.classInchargeId === formData.mentorId
            ? formData.mentorId
            : formData.mentorId,
        selectedEventType:
          activeTab === "External OD" ? selectedEventType : null,
      };

      const res = await fetch("/api/od-request", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      const data = await res.json();
      if (!data.success) {
        if (
          data.message.includes("Leave end date must be after the start date")
        ) {
          setErrorMessage("Leave end date must be after the start date");
        } else if (
          data.message.includes(
            "You already have a leave request for this period"
          )
        ) {
          setErrorMessage("You already have a leave request for this period");
        } else {
          setErrorMessage(data.message);
        }
        setLoading(false);
        return;
      }
      if (res.ok) {
        setLoading(false);
        setTab("Your OD Requests");
      }
    } catch (error) {
      setErrorMessage(
        "An error occurred while submitting the OD request. Please try again later."
      );
      setLoading(false);
    }
  };

  const renderInternalODForm = () => (
    <div className="space-y-6">
      {/* Date Selection */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            <span className="flex items-center gap-2">
              <Calendar size={16} className="text-slate-500" />
              Start Date
              <span className="text-rose-400">*</span>
            </span>
          </label>
          <input
            type="date"
            name="startDate"
            value={formData.startDate}
            onChange={handleChange}
            className={`w-full rounded-lg border ${
              errors.startDate
                ? "border-rose-300 dark:border-rose-700"
                : "border-slate-200 dark:border-slate-700"
            } bg-slate-50 dark:bg-slate-800 text-sm px-4 py-2.5 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:focus:ring-slate-600 focus:border-transparent transition-all`}
          />
          <ErrorMessage error={errors.startDate} />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            <span className="flex items-center gap-2">
              <Calendar size={16} className="text-slate-500" />
              End Date
              <span className="text-rose-400">*</span>
            </span>
          </label>
          <input
            type="date"
            name="endDate"
            value={formData.endDate}
            onChange={handleChange}
            className={`w-full rounded-lg border ${
              errors.endDate
                ? "border-rose-300 dark:border-rose-700"
                : "border-slate-200 dark:border-slate-700"
            } bg-slate-50 dark:bg-slate-800 text-sm px-4 py-2.5 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:focus:ring-slate-600 focus:border-transparent transition-all`}
          />
          <ErrorMessage error={errors.endDate} />
        </div>
      </div>

      {/* Reason Section */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          <span className="flex items-center gap-2">
            <FileText size={16} className="text-slate-500" />
            Reason for OD
            <span className="text-rose-400">*</span>
          </span>
        </label>
        <textarea
          name="reason"
          value={formData.reason}
          onChange={handleChange}
          rows="4"
          className={`w-full rounded-lg border ${
            errors.reason
              ? "border-rose-300 dark:border-rose-700"
              : "border-slate-200 dark:border-slate-700"
          } bg-slate-50 dark:bg-slate-800 text-sm px-4 py-3 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:focus:ring-slate-600 focus:border-transparent transition-all resize-none`}
          placeholder="Please provide the reason for internal OD..."
        />
        <ErrorMessage error={errors.reason} />
      </div>
    </div>
  );

  const renderExternalODForm = () => (
    <div className="space-y-6">
      {/* College and City */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            <span className="flex items-center gap-2">
              <Building2 size={16} className="text-slate-500" />
              College/Company
              <span className="text-rose-400">*</span>
            </span>
          </label>
          <input
            type="text"
            name="collegeName"
            value={formData.collegeName}
            onChange={handleChange}
            className={`w-full rounded-lg border ${
              errors.collegeName
                ? "border-rose-300 dark:border-rose-700"
                : "border-slate-200 dark:border-slate-700"
            } bg-slate-50 dark:bg-slate-800 text-sm px-4 py-2.5 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:focus:ring-slate-600 focus:border-transparent transition-all`}
            placeholder="Enter college or company name"
          />
          <ErrorMessage error={errors.collegeName} />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            <span className="flex items-center gap-2">
              <MapPin size={16} className="text-slate-500" />
              City
              <span className="text-rose-400">*</span>
            </span>
          </label>
          <input
            type="text"
            name="city"
            value={formData.city}
            onChange={handleChange}
            className={`w-full rounded-lg border ${
              errors.city
                ? "border-rose-300 dark:border-rose-700"
                : "border-slate-200 dark:border-slate-700"
            } bg-slate-50 dark:bg-slate-800 text-sm px-4 py-2.5 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:focus:ring-slate-600 focus:border-transparent transition-all`}
            placeholder="Enter city name"
          />
          <ErrorMessage error={errors.city} />
        </div>
      </div>

      {/* Event Name */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          <span className="flex items-center gap-2">
            <Trophy size={16} className="text-slate-500" />
            Event Name
            <span className="text-rose-400">*</span>
          </span>
        </label>
        <input
          type="text"
          name="eventName"
          value={formData.eventName}
          onChange={handleChange}
          className={`w-full rounded-lg border ${
            errors.eventName
              ? "border-rose-300 dark:border-rose-700"
              : "border-slate-200 dark:border-slate-700"
          } bg-slate-50 dark:bg-slate-800 text-sm px-4 py-2.5 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:focus:ring-slate-600 focus:border-transparent transition-all`}
          placeholder="Enter event name"
        />
        <ErrorMessage error={errors.eventName} />
      </div>

      {/* Date Selection */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            <span className="flex items-center gap-2">
              <Calendar size={16} className="text-slate-500" />
              Start Date
              <span className="text-rose-400">*</span>
            </span>
          </label>
          <input
            type="date"
            name="startDate"
            value={formData.startDate}
            onChange={handleChange}
            className={`w-full rounded-lg border ${
              errors.startDate
                ? "border-rose-300 dark:border-rose-700"
                : "border-slate-200 dark:border-slate-700"
            } bg-slate-50 dark:bg-slate-800 text-sm px-4 py-2.5 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:focus:ring-slate-600 focus:border-transparent transition-all`}
          />
          <ErrorMessage error={errors.startDate} />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            <span className="flex items-center gap-2">
              <Calendar size={16} className="text-slate-500" />
              End Date
              <span className="text-rose-400">*</span>
            </span>
          </label>
          <input
            type="date"
            name="endDate"
            value={formData.endDate}
            onChange={handleChange}
            className={`w-full rounded-lg border ${
              errors.endDate
                ? "border-rose-300 dark:border-rose-700"
                : "border-slate-200 dark:border-slate-700"
            } bg-slate-50 dark:bg-slate-800 text-sm px-4 py-2.5 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:focus:ring-slate-600 focus:border-transparent transition-all`}
          />
          <ErrorMessage error={errors.endDate} />
        </div>
      </div>

      {/* Event Types */}
      <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-5 border border-slate-200 dark:border-slate-700">
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-4">
          <span className="flex items-center gap-2">
            Event Type
            <span className="text-rose-400">*</span>
          </span>
        </label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            { id: "paperPresentation", label: "Paper Presentation" },
            { id: "projectPresentation", label: "Project Presentation" },
            { id: "otherEvent", label: "Other Event" },
          ].map((type) => (
            <label
              key={type.id}
              className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-white dark:hover:bg-slate-700/50 transition-colors cursor-pointer group"
            >
              <Checkbox
                id={type.id}
                checked={selectedEventType[type.id]}
                onChange={() => handleEventTypeChange(type.id)}
                className="text-slate-600 dark:text-slate-400"
              />
              <span className="text-sm text-slate-600 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-300">
                {type.label}
              </span>
            </label>
          ))}
        </div>
        <ErrorMessage error={errors.eventType} />
      </div>

      {/* Conditional Fields */}
      <div className="space-y-6">
        {selectedEventType.paperPresentation && (
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              <span className="flex items-center gap-2">
                <FileText size={16} className="text-slate-500" />
                Paper Title
                <span className="text-rose-400">*</span>
              </span>
            </label>
            <input
              type="text"
              name="paperTitle"
              value={formData.paperTitle}
              onChange={handleChange}
              className={`w-full rounded-lg border ${
                errors.paperTitle
                  ? "border-rose-300 dark:border-rose-700"
                  : "border-slate-200 dark:border-slate-700"
              } bg-slate-50 dark:bg-slate-800 text-sm px-4 py-2.5 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:focus:ring-slate-600 focus:border-transparent transition-all`}
              placeholder="Enter paper title"
            />
            <ErrorMessage error={errors.paperTitle} />
          </div>
        )}

        {selectedEventType.projectPresentation && (
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              <span className="flex items-center gap-2">
                <FileText size={16} className="text-slate-500" />
                Project Title
                <span className="text-rose-400">*</span>
              </span>
            </label>
            <input
              type="text"
              name="projectTitle"
              value={formData.projectTitle}
              onChange={handleChange}
              className={`w-full rounded-lg border ${
                errors.projectTitle
                  ? "border-rose-300 dark:border-rose-700"
                  : "border-slate-200 dark:border-slate-700"
              } bg-slate-50 dark:bg-slate-800 text-sm px-4 py-2.5 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:focus:ring-slate-600 focus:border-transparent transition-all`}
              placeholder="Enter project title"
            />
            <ErrorMessage error={errors.projectTitle} />
          </div>
        )}

        {selectedEventType.otherEvent && (
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              <span className="flex items-center gap-2">
                <FileText size={16} className="text-slate-500" />
                Event Details
                <span className="text-rose-400">*</span>
              </span>
            </label>
            <textarea
              name="eventDetails"
              value={formData.eventDetails}
              onChange={handleChange}
              rows="4"
              className={`w-full rounded-lg border ${
                errors.eventDetails
                  ? "border-rose-300 dark:border-rose-700"
                  : "border-slate-200 dark:border-slate-700"
              } bg-slate-50 dark:bg-slate-800 text-sm px-4 py-3 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:focus:ring-slate-600 focus:border-transparent transition-all resize-none`}
              placeholder="Please provide detailed information about the event..."
            />
            <ErrorMessage error={errors.eventDetails} />
          </div>
        )}
      </div>
    </div>
  );

  const ErrorMessage = ({ error }) => {
    if (!error) return null;
    return (
      <p className="text-rose-500 text-xs mt-1.5 flex items-center gap-1.5">
        <AlertCircle size={12} />
        {error}
      </p>
    );
  };

  return (
    <div className="max-w-3xl mx-auto py-6 px-4">
      {/* Form Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
        {errorMessage && (
          <div className="m-6 mb-0 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
            <AlertCircle size={18} />
            {errorMessage}
          </div>
        )}
        <div className="p-8">
          <Tabs theme={customTabTheme} onActiveTabChange={handleTabChange}>
            <Tabs.Item active={activeTab === "Internal OD"} title="Internal OD">
              <form onSubmit={handleSubmit} className="space-y-6">
                {renderInternalODForm()}
                <button
                  type="submit"
                  className={`w-full ${
                    loading
                      ? "bg-slate-300 dark:bg-slate-700 text-slate-500 dark:text-slate-400 cursor-not-allowed"
                      : "bg-slate-700 dark:bg-slate-600 hover:bg-slate-600 dark:hover:bg-slate-500 text-white"
                  } py-3 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2 shadow-sm`}
                  disabled={loading}
                >
                  {loading ? (
                    <ScaleLoader color="white" height={15} />
                  ) : (
                    <>
                      Submit Internal OD Request
                      <ChevronRight size={18} />
                    </>
                  )}
                </button>
              </form>
            </Tabs.Item>

            <Tabs.Item active={activeTab === "External OD"} title="External OD">
              <form onSubmit={handleSubmit} className="space-y-6">
                {renderExternalODForm()}
                <button
                  type="submit"
                  className={`w-full ${
                    loading
                      ? "bg-slate-300 dark:bg-slate-700 text-slate-500 dark:text-slate-400 cursor-not-allowed"
                      : "bg-slate-700 dark:bg-slate-600 hover:bg-slate-600 dark:hover:bg-slate-500 text-white"
                  } py-3 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2 shadow-sm`}
                  disabled={loading}
                >
                  {loading ? (
                    <ScaleLoader color="white" height={15} />
                  ) : (
                    <>
                      Submit External OD Request
                      <ChevronRight size={18} />
                    </>
                  )}
                </button>
              </form>
            </Tabs.Item>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
