import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { Search, ArrowUpDown, ChevronRight, Mail, Send, X } from "lucide-react";
import { toast } from "react-hot-toast";

const MenteeList = () => {
  const { currentUser } = useSelector((state) => state.user);
  const [mentees, setMentees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState(null);
  const [sortConfig, setSortConfig] = useState({
    key: "roll_no",
    direction: "asc",
  });
  const [leaveStats, setLeaveStats] = useState({});
  const [expandedRow, setExpandedRow] = useState(null);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailSubject, setEmailSubject] = useState("");
  const [emailMessage, setEmailMessage] = useState("");
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [emailStatus, setEmailStatus] = useState(null);
  const SEMESTER_START_DATE = new Date("2025-07-01T00:00:00.000Z");

  useEffect(() => {
    const fetchMenteesAndLeaves = async () => {
      try {
        // Fetch mentees
        const menteeResponse = await fetch(
          `/api/fetch/mentee/${currentUser.userId}`
        );
        if (!menteeResponse.ok) throw new Error("Failed to fetch mentees");
        const menteeData = await menteeResponse.json();

        // Fetch leave statistics for each mentee
        const leaveStatsObj = {};
        for (const mentee of menteeData) {
          const leaveResponse = await fetch(
            `/api/getleaverequest/${mentee._id}`
          );
          if (leaveResponse.ok) {
            const leaveData = await leaveResponse.json();
            const filteredLeaves = leaveData.filter(
              (leave) => new Date(leave.createdAt) >= SEMESTER_START_DATE
            );
            leaveStatsObj[mentee.roll_no] = {
              totalLeaves: filteredLeaves.length,
              totalDays: filteredLeaves.reduce(
                (acc, leave) => acc + leave.noOfDays,
                0
              ),
              medicalLeaves: filteredLeaves.filter((leave) => leave.forMedical)
                .length,
              approvedLeaves: filteredLeaves.filter(
                (leave) => leave.status === "approved"
              ).length,
              rejectedLeaves: filteredLeaves.filter(
                (leave) => leave.status === "rejected"
              ).length,
              pendingLeaves: filteredLeaves.filter(
                (leave) => leave.status === "pending"
              ).length,
            };
          }
        }

        setMentees(menteeData);
        setLeaveStats(leaveStatsObj);
        setError(null);
      } catch (error) {
        console.error("Error:", error);
        setError("Failed to load data. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    if (currentUser.userId) {
      fetchMenteesAndLeaves();
    }
  }, [currentUser.userId]);

  const handleSort = (key) => {
    setSortConfig({
      key,
      direction:
        sortConfig.key === key && sortConfig.direction === "asc"
          ? "desc"
          : "asc",
    });
  };

  const sortedMentees = [...mentees].sort((a, b) => {
    if (sortConfig.direction === "asc") {
      return a[sortConfig.key] > b[sortConfig.key] ? 1 : -1;
    }
    return a[sortConfig.key] < b[sortConfig.key] ? 1 : -1;
  });

  const filteredMentees = sortedMentees.filter(
    (mentee) =>
      mentee.roll_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mentee.register_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mentee.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const MobileRow = ({ mentee }) => (
    <div className="space-y-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
      <div className="flex justify-between items-start">
        <div>
          <p className="font-medium text-gray-900 dark:text-gray-200">
            {mentee.name}{" "}
            <span className="text-gray-500 dark:text-gray-400">
              ({mentee.roll_no})
            </span>
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {mentee.register_no}
          </p>
        </div>
        <button
          onClick={() =>
            setExpandedRow(expandedRow === mentee._id ? null : mentee._id)
          }
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-full transition-colors"
        >
          <ChevronRight
            size={20}
            className={`transform transition-transform ${
              expandedRow === mentee._id ? "rotate-90" : ""
            }`}
          />
        </button>
      </div>

      {expandedRow === mentee._id && (
        <div className="space-y-3 pt-2 border-t border-gray-200 dark:border-gray-600">
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Email</p>
            <p className="text-sm text-gray-900 dark:text-gray-200">
              {mentee.email}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Contact</p>
            <p className="text-sm text-gray-900 dark:text-gray-200">
              {mentee.phone}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Parent Contact
            </p>
            <p className="text-sm text-gray-900 dark:text-gray-200">
              {mentee.parent_phone}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Leave Statistics
            </p>
            {leaveStats[mentee.roll_no] ? (
              <div className="space-y-1 mt-1">
                <p className="text-sm text-gray-900 dark:text-gray-200">
                  Total Leaves: {leaveStats[mentee.roll_no].totalLeaves} (
                  {leaveStats[mentee.roll_no].totalDays} days)
                </p>
                <div className="grid grid-cols-2 gap-2 text-xs text-gray-500 dark:text-gray-400">
                  <p>Medical: {leaveStats[mentee.roll_no].medicalLeaves}</p>
                  <p>Approved: {leaveStats[mentee.roll_no].approvedLeaves}</p>
                  <p>Rejected: {leaveStats[mentee.roll_no].rejectedLeaves}</p>
                  <p>Pending: {leaveStats[mentee.roll_no].pendingLeaves}</p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-gray-400 dark:text-gray-500">
                No leaves
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1f3a6e]"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-red-500 text-center p-4 bg-white dark:bg-gray-800 rounded-lg">
        {error}
      </div>
    );
  }

  return (
    <div className="w-full mx-auto p-4">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold text-gray-800 dark:text-gray-200">
              Mentee List
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Total Mentees: {mentees.length}
            </p>
          </div>

          {/* Search Bar */}
          <div className="flex items-center justify-between gap-2">
            <div className="relative w-full md:w-auto">
              <Search
                size={20}
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                placeholder="Search mentees..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full md:w-auto pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1f3a6e] dark:bg-gray-700 dark:text-gray-200"
              />
            </div>
            <button
              onClick={() => {
                if (mentees.length === 0) {
                  toast.error("No mentees available to send email");
                  return;
                }
                setShowEmailModal(true);
              }}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors shadow-sm font-medium"
            >
              <Mail size={18} />
              Send Email to Mentees
            </button>
          </div>
        </div>
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 dark:bg-gray-700/50 text-gray-600 dark:text-gray-400">
              <tr>
                {[
                  "Roll No",
                  "Name",
                  "Email",
                  "Phone",
                  "Parent Phone",
                  "Leave Stats",
                ].map((header, index) => (
                  <th
                    key={index}
                    className="px-4 py-3 font-medium cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700"
                    onClick={() =>
                      handleSort(header.toLowerCase().replace(" ", "_"))
                    }
                  >
                    <div className="flex items-center gap-2">
                      {header}
                      <ArrowUpDown size={14} />
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {filteredMentees.map((mentee, index) => (
                <tr
                  key={index}
                  className="hover:bg-gray-50 dark:hover:bg-gray-700/50"
                >
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-200">
                    {mentee.roll_no}
                  </td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                    {mentee.name}
                  </td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                    {mentee.email}
                  </td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                    {mentee.phone}
                  </td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                    {mentee.parent_phone}
                  </td>
                  <td className="px-4 py-3">
                    {leaveStats[mentee.roll_no] ? (
                      <div className="space-y-1">
                        <p className="text-sm text-gray-600 dark:text-gray-300">
                          Total Leaves : {leaveStats[mentee.roll_no].totalDays}{" "}
                          days
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Medical: {leaveStats[mentee.roll_no].medicalLeaves} |
                          Approved: {leaveStats[mentee.roll_no].approvedLeaves}{" "}
                          | Rejected:{" "}
                          {leaveStats[mentee.roll_no].rejectedLeaves} | Pending:{" "}
                          {leaveStats[mentee.roll_no].pendingLeaves}
                        </p>
                      </div>
                    ) : (
                      <span className="text-gray-400 dark:text-gray-500">
                        No leaves
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile List View */}
      <div className="md:hidden space-y-4">
        {filteredMentees.map((mentee) => (
          <MobileRow key={mentee._id} mentee={mentee} />
        ))}
      </div>

      {/* Email Modal */}
      {showEmailModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <div>
                <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200">
                  Send Email to Mentees
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Sending to {mentees.length} mentee
                  {mentees.length !== 1 ? "s" : ""}
                </p>
              </div>
              <button
                onClick={() => {
                  setShowEmailModal(false);
                  setEmailSubject("");
                  setEmailMessage("");
                  setEmailStatus(null);
                }}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <X size={20} className="text-gray-500 dark:text-gray-400" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Email Subject <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  placeholder="Enter email subject"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-gray-200"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Message Content <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={emailMessage}
                  onChange={(e) => setEmailMessage(e.target.value)}
                  placeholder="Enter your message to mentees..."
                  rows={8}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-gray-200 resize-none"
                />
              </div>

              {/* Email Status */}
              {emailStatus && (
                <div
                  className={`p-4 rounded-lg ${
                    emailStatus.success
                      ? "bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800"
                      : "bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800"
                  }`}
                >
                  <p
                    className={`font-medium ${
                      emailStatus.success
                        ? "text-green-800 dark:text-green-300"
                        : "text-red-800 dark:text-red-300"
                    }`}
                  >
                    {emailStatus.message}
                  </p>
                  {emailStatus.results && (
                    <div className="mt-3 grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600 dark:text-gray-400">
                          Total
                        </p>
                        <p className="font-semibold text-gray-800 dark:text-gray-200">
                          {emailStatus.results.total}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600 dark:text-gray-400">
                          Successful
                        </p>
                        <p className="font-semibold text-green-600 dark:text-green-400">
                          {emailStatus.results.successful}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600 dark:text-gray-400">
                          Failed
                        </p>
                        <p className="font-semibold text-red-600 dark:text-red-400">
                          {emailStatus.results.failed}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={() => {
                  setShowEmailModal(false);
                  setEmailSubject("");
                  setEmailMessage("");
                  setEmailStatus(null);
                }}
                className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                disabled={isSendingEmail}
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  if (!emailSubject.trim() || !emailMessage.trim()) {
                    toast.error("Please fill in both subject and message");
                    return;
                  }

                  setIsSendingEmail(true);
                  setEmailStatus(null);

                  try {
                    // Collect all mentee IDs
                    const menteeIds = mentees.map((m) => m._id);

                    const response = await fetch(
                      "/api/notification/send-to-mentees",
                      {
                        method: "POST",
                        headers: {
                          "Content-Type": "application/json",
                        },
                        body: JSON.stringify({
                          menteeIds,
                          customTitle: emailSubject.trim(),
                          customMessage: emailMessage.trim(),
                        }),
                      }
                    );

                    const data = await response.json();

                    if (response.ok) {
                      setEmailStatus({
                        success: true,
                        message: `Successfully sent email to ${
                          data.results.successful
                        } mentee${data.results.successful !== 1 ? "s" : ""}`,
                        results: data.results,
                      });
                      toast.success(
                        `Sent to ${data.results.successful} mentees`
                      );
                      // Clear form after successful send
                      setTimeout(() => {
                        setEmailSubject("");
                        setEmailMessage("");
                      }, 2000);
                    } else {
                      setEmailStatus({
                        success: false,
                        message: data.message || "Failed to send email",
                        results: null,
                      });
                      toast.error(data.message || "Failed to send email");
                    }
                  } catch (error) {
                    setEmailStatus({
                      success: false,
                      message: "Failed to send email. Please try again.",
                      results: null,
                    });
                    toast.error("Failed to send email");
                  } finally {
                    setIsSendingEmail(false);
                  }
                }}
                disabled={
                  isSendingEmail || !emailSubject.trim() || !emailMessage.trim()
                }
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                {isSendingEmail ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Sending...
                  </>
                ) : (
                  <>
                    <Send size={18} />
                    Send Email
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MenteeList;
