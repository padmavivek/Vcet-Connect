import { useState } from "react";
import { Users, Download } from "lucide-react";
import DashboardSidebar from "../components/layout/DashboardSidebar";
import HODGenerativeSummary from "../components/systems/HODGenerativeSummary";
import { useSelector } from "react-redux";
import DepartmentStaffManagement from "../components/systems/admin/DepartmentStaffManagement";
import ManageStudents from "../components/systems/admin/ManageStudents";

const SupportManagement = () => {
  const { currentUser } = useSelector((state) => state.user);
  const [activeTab, setActiveTab] = useState("manage_staffs");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const renderContent = () => {
    switch (activeTab) {
      case "manage_staffs":
        return (
          <div>
            <DepartmentStaffManagement />
          </div>
        );

      case "download_reports":
        return (
          <div>
            {currentUser && <HODGenerativeSummary currentUser={currentUser} />}
          </div>
        );
      
      case "manage_students":
        return (
          <div>
            <ManageStudents />
          </div>
        );

      default:
        return null;
    }
  };

  const menuItems = [
    {
      id: "download_reports",
      icon: <Download size={18} />,
      label: "Download Reports",
    },
    {
      id: "manage_staffs",
      icon: <Users size={18} />,
      label: "Manage Staffs",
    },
    {
      id: "manage_students",
      icon: <Users size={18} />,
      label: "Manage Students",
    },
  ];
  

  return (
    <div className="min-h-screen bg-[#f3f4f6] dark:bg-gray-900">
      <DashboardSidebar
        menuItems={menuItems}
        currentTab={activeTab}
        onTabChange={setActiveTab}
        title="Support Management Dashboard"
        onSidebarToggle={setIsSidebarOpen}
      />

      <div
        className={`transition-all duration-300 ${
          isSidebarOpen ? "lg:ml-64" : "lg:ml-20"
        } p-6`}
      >
        {renderContent()}
      </div>
    </div>
  );
};

export default SupportManagement;
