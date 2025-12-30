import { useEffect, useState } from "react";
import { Checkbox } from "flowbite-react";
import { useSelector } from "react-redux";
import { ScaleLoader } from "react-spinners";
import {
  Calendar,
  Clock,
  FileText,
  AlertCircle,
  ArrowRightIcon,
} from "lucide-react";

export default function LeaveRequestForm({ setTab, mentor, classIncharge }) {
  const { currentUser } = useSelector((state) => state.user);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [errors, setErrors] = useState({});
  const [forMedical, setForMedical] = useState(false);
  const [forOneDay, setForOneDay] = useState(false);
  const [isHalfDay, setIsHalfDay] = useState(null);

  const [formData, setFormData] = useState({
    name: currentUser.name,
    parent_phone: currentUser.parent_phone,
    email: currentUser.email,
    userId:
      currentUser.userType === "Staff" ? currentUser.userId : currentUser.id,
    userType: currentUser.userType,
    rollNo:
      currentUser.userType === "Staff" ? currentUser.id : currentUser.roll_no,
    regNo: currentUser.register_no,
    forMedical,
    batchId: currentUser.batchId,
    sectionId: currentUser.sectionId,
    section_name: currentUser.section_name,
    departmentId: currentUser.departmentId,
    reason: "",
    classInchargeId: classIncharge._id,
    mentorId: mentor._id,
    leaveStartDate: "",
    leaveEndDate: "",
    isHalfDay: null,
    noOfDays: 0,
    typeOfLeave: "",
  });

  const handleForMedicalChange = (e) => {
    setForMedical(e.target.checked);
    setFormData({ ...formData, forMedical: e.target.checked });
  };

  const calculateDays = () => {
    const { leaveStartDate, leaveEndDate } = formData;

    if (!leaveStartDate || !leaveEndDate) return;

    const startDate = new Date(leaveStartDate);
    const endDate = new Date(leaveEndDate);

    let totalDays = 0;
    let isSecondSaturdayInRange = false;

    // Ensure startDate is not after endDate
    if (startDate > endDate) {
      console.error("Start date must not be after end date");
      return;
    }

    for (
      let date = new Date(startDate);
      date <= endDate;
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

    // Calculate the total number of days inclusive
    const differenceInTime = endDate.getTime() - startDate.getTime();
    const differenceInDays =
      Math.ceil(differenceInTime / (1000 * 3600 * 24)) + 1;

    setFormData((prevFormData) => ({
      ...prevFormData,
      noOfDays: totalDays,
      differenceInDays: differenceInDays,
    }));
  };

  useEffect(() => {
    if (forOneDay && formData.leaveStartDate) {
      setFormData((prevFormData) => ({
        ...prevFormData,
        leaveEndDate: prevFormData.leaveStartDate,
      }));
    }
    calculateDays();
  }, [formData.leaveStartDate, formData.leaveEndDate, forOneDay]);

  const getISTTime = () => {
    const now = new Date();
    // Convert to IST (UTC+5:30)
    const istTime = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
    return {
      hours: istTime.getUTCHours(),
      minutes: istTime.getUTCMinutes(),
      date: istTime.toISOString().split("T")[0],
      timestamp: istTime.getTime(),
    };
  };

  const isAfterCutoffTime = () => {
    const { hours, minutes } = getISTTime();
    // Convert current time to minutes for easier comparison
    const currentTimeInMinutes = hours * 60 + minutes;
    // 8:00 AM in minutes = 8 * 60 = 480 minutes
    return currentTimeInMinutes >= 480;
  };

  const validateForm = () => {
    const newErrors = {};
    const { date: currentDateStr } = getISTTime();
    const isAfter8AM = isAfterCutoffTime();

    // Check if trying to apply leave for today
    if (formData.leaveStartDate === currentDateStr) {
      if (isAfter8AM && !isHalfDay) {
        newErrors.leaveStartDate =
          "Cannot apply full-day leave after 8:00 AM IST for today";
      }
    }

    if (!formData.departmentId) {
      newErrors.departmentId = "Department must be selected";
    }

    if (!formData.leaveStartDate) {
      newErrors.leaveStartDate = "Date from must be selected";
    } else if (formData.leaveStartDate < currentDateStr) {
      newErrors.leaveStartDate = "Date from must not be in the past";
    }

    if (!forOneDay && !isHalfDay && !formData.leaveEndDate) {
      newErrors.leaveEndDate = "Date to must be selected";
    } else if (
      formData.leaveEndDate &&
      formData.leaveEndDate < currentDateStr
    ) {
      newErrors.leaveEndDate = "Date to must not be in the past";
    } else if (
      !forOneDay &&
      formData.leaveEndDate &&
      formData.leaveEndDate < formData.leaveStartDate
    ) {
      newErrors.leaveEndDate = "Date to must be greater than Date from";
    }

    if (!formData.reason) {
      newErrors.reason = "Reason must be given";
    } else if (formData.reason.length > 50) {
      newErrors.reason = "Reason must be less than 50 characters";
    }

    return newErrors;
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    // Validate dates immediately when they are selected
    if (
      e.target.name === "leaveStartDate" ||
      e.target.name === "leaveEndDate"
    ) {
      const { date: currentDateStr } = getISTTime();
      const isAfter8AM = isAfterCutoffTime();
      const newErrors = { ...errors };

      // Clear previous date-related errors
      delete newErrors.leaveStartDate;
      delete newErrors.leaveEndDate;

      if (e.target.name === "leaveStartDate") {
        if (e.target.value === currentDateStr && isAfter8AM && !isHalfDay) {
          newErrors.leaveStartDate =
            "Cannot apply full-day leave after 8:00 AM IST for today";
        } else if (e.target.value < currentDateStr) {
          newErrors.leaveStartDate = "Date from must not be in the past";
        }
      }

      if (e.target.name === "leaveEndDate") {
        if (e.target.value < currentDateStr) {
          newErrors.leaveEndDate = "Date to must not be in the past";
        } else if (e.target.value < formData.leaveStartDate) {
          newErrors.leaveEndDate = "Date to must be greater than Date from";
        }
      }

      setErrors(newErrors);
    }
  };

  const handleForOneDayChange = (e) => {
    setForOneDay(e.target.checked);
    if (e.target.checked) {
      setFormData({ ...formData, leaveEndDate: formData.leaveStartDate });
    }
  };

  const handleIsHalfDayChange = (selectedOption) => {
    const newIsHalfDay = isHalfDay === selectedOption ? null : selectedOption;
    setIsHalfDay(newIsHalfDay);

    // Clear any time-related errors when half-day is selected
    if (newIsHalfDay) {
      const newErrors = { ...errors };
      if (
        newErrors.leaveStartDate &&
        newErrors.leaveStartDate.includes("8:00 AM")
      ) {
        delete newErrors.leaveStartDate;
      }
      setErrors(newErrors);
    }

    setFormData({
      ...formData,
      isHalfDay: newIsHalfDay,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formErrors = validateForm();
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }
    try {
      setLoading(true);
      setErrorMessage(null);
      const res = await fetch("/api/leave-request", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          toDate: forOneDay ? formData.leaveStartDate : formData.leaveEndDate,
          forMedical: forMedical ? true : false,
        }),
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
        setTab("Your Leave Requests");
      }
    } catch (error) {
      setErrorMessage(
        "An error occurred while submitting the leave request. Please try again later."
      );
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-6 px-4">
      {/* Form Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
        <form onSubmit={handleSubmit} className="p-8">
          {/* Date Fields */}
          <div className="mb-8">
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
                  name="leaveStartDate"
                  value={formData.leaveStartDate}
                  onChange={handleChange}
                  className={`w-full rounded-lg border ${
                    errors.leaveStartDate
                      ? "border-rose-300 dark:border-rose-700"
                      : "border-slate-200 dark:border-slate-700"
                  } bg-slate-50 dark:bg-slate-800 text-sm px-4 py-2.5 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:focus:ring-slate-600 focus:border-transparent transition-all`}
                />
                {errors.leaveStartDate && (
                  <p className="text-rose-500 text-xs mt-1.5 flex items-center gap-1.5">
                    <AlertCircle size={12} />
                    {errors.leaveStartDate}
                  </p>
                )}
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
                  name="leaveEndDate"
                  value={formData.leaveEndDate}
                  onChange={handleChange}
                  disabled={forOneDay}
                  className={`w-full rounded-lg border ${
                    errors.leaveEndDate
                      ? "border-rose-300 dark:border-rose-700"
                      : "border-slate-200 dark:border-slate-700"
                  } bg-slate-50 dark:bg-slate-800 text-sm px-4 py-2.5 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:focus:ring-slate-600 focus:border-transparent transition-all ${
                    forOneDay ? "opacity-50 cursor-not-allowed" : ""
                  }`}
                />
                {errors.leaveEndDate && (
                  <p className="text-rose-500 text-xs mt-1.5 flex items-center gap-1.5">
                    <AlertCircle size={12} />
                    {errors.leaveEndDate}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Leave Options */}
          <div className="mb-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Leave Duration */}
              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-5 border border-slate-200 dark:border-slate-700">
                <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">
                  Leave Duration
                </h3>
                <div className="space-y-3">
                  <label className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-white dark:hover:bg-slate-700/50 transition-colors cursor-pointer group">
                    <Checkbox
                      id="forOneDay"
                      checked={forOneDay}
                      onChange={handleForOneDayChange}
                      className="text-slate-600 dark:text-slate-400"
                    />
                    <span className="text-sm text-slate-600 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-300">
                      Single Day Leave
                    </span>
                  </label>
                  <label className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-white dark:hover:bg-slate-700/50 transition-colors cursor-pointer group">
                    <Checkbox
                      id="forMedical"
                      checked={forMedical}
                      onChange={handleForMedicalChange}
                      className="text-slate-600 dark:text-slate-400"
                    />
                    <span className="text-sm text-slate-600 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-300">
                      Medical Leave
                    </span>
                  </label>
                </div>
              </div>

              {/* Half Day Options */}
              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-5 border border-slate-200 dark:border-slate-700">
                <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4 flex items-center gap-2">
                  <Clock size={16} className="text-slate-500" />
                  Half Day Options
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-white dark:hover:bg-slate-700/50 transition-colors cursor-pointer group">
                    <Checkbox
                      id="FN"
                      checked={isHalfDay === "FN"}
                      onChange={() => handleIsHalfDayChange("FN")}
                      className="text-slate-600 dark:text-slate-400"
                    />
                    <span className="text-sm text-slate-600 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-300">
                      Forenoon
                    </span>
                  </label>
                  <label className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-white dark:hover:bg-slate-700/50 transition-colors cursor-pointer group">
                    <Checkbox
                      id="AN"
                      checked={isHalfDay === "AN"}
                      onChange={() => handleIsHalfDayChange("AN")}
                      className="text-slate-600 dark:text-slate-400"
                    />
                    <span className="text-sm text-slate-600 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-300">
                      Afternoon
                    </span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Reason Section */}
          <div className="mb-8">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              <span className="flex items-center gap-2">
                <FileText size={16} className="text-slate-500" />
                Reason for Leave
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
              placeholder="Please provide a detailed reason for your leave request..."
            ></textarea>
            {errors.reason && (
              <p className="text-rose-500 text-xs mt-1.5 flex items-center gap-1.5">
                <AlertCircle size={12} />
                {errors.reason}
              </p>
            )}
          </div>

          {/* Error Messages & Submit Button */}
          <div className="space-y-4">
            {errorMessage && (
              <div className="bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
                <AlertCircle size={18} />
                {errorMessage}
              </div>
            )}
            {isAfterCutoffTime() &&
            !isHalfDay &&
            formData.leaveStartDate === getISTTime().date ? (
              <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
                <AlertCircle size={18} />
                You cannot apply for a full-day leave after 8:00 AM IST for
                today. Please select a half-day option if needed.
              </div>
            ) : (
              <button
                type="submit"
                className={`w-full ${
                  loading ||
                  Object.keys(errors).length > 0 ||
                  (isAfterCutoffTime() &&
                    formData.leaveStartDate === getISTTime().date &&
                    !isHalfDay)
                    ? "bg-slate-300 dark:bg-slate-700 text-slate-500 dark:text-slate-400 cursor-not-allowed"
                    : "bg-slate-700 dark:bg-slate-600 hover:bg-slate-600 dark:hover:bg-slate-500 text-white"
                } py-3 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2 shadow-sm`}
                disabled={
                  loading ||
                  Object.keys(errors).length > 0 ||
                  (isAfterCutoffTime() &&
                    formData.leaveStartDate === getISTTime().date &&
                    !isHalfDay)
                }
              >
                {loading ? (
                  <ScaleLoader color="white" height={15} />
                ) : (
                  <>
                    <span>Request Leave</span>
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M14 5l7 7m0 0l-7 7m7-7H3"
                      />
                    </svg>
                  </>
                )}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
