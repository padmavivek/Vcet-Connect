import { useDroppable } from "@dnd-kit/core";
import { UserCheck, Users, Plus } from "lucide-react";
import DraggableStaff from "./DraggableStaff";
import PropTypes from "prop-types";

const DroppableSection = ({
  section,
  assignedStaff,
  role,
  onRemoveStaff,
  canDrop = true,
  allAssignments = {},
}) => {
  const { setNodeRef, isOver } = useDroppable({
    id: `${role}-${section._id}`,
    disabled: !canDrop,
  });

  const getRoleIcon = () => {
    switch (role) {
      case "classIncharge":
        return <UserCheck className="text-blue-500" size={20} />;
      case "mentor":
        return <Users className="text-green-500" size={20} />;
      default:
        return <UserCheck className="text-gray-500" size={20} />;
    }
  };

  const getRoleTitle = () => {
    switch (role) {
      case "classIncharge":
        return "Class Incharge";
      case "mentor":
        return "Mentor";
      default:
        return "Staff";
    }
  };

  const getRoleColor = () => {
    switch (role) {
      case "classIncharge":
        return "border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-900/20";
      case "mentor":
        return "border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20";
      default:
        return "border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800";
    }
  };

  const getHoverColor = () => {
    if (!canDrop) return "";
    switch (role) {
      case "classIncharge":
        return "hover:border-blue-300 hover:bg-blue-100 dark:hover:border-blue-700 dark:hover:bg-blue-900/30";
      case "mentor":
        return "hover:border-green-300 hover:bg-green-100 dark:hover:border-green-700 dark:hover:bg-green-900/30";
      default:
        return "hover:border-gray-300 hover:bg-gray-100 dark:hover:border-gray-600 dark:hover:bg-gray-700";
    }
  };

  const isOverColor = () => {
    if (!isOver) return "";
    switch (role) {
      case "classIncharge":
        return "border-blue-400 bg-blue-100 dark:border-blue-600 dark:bg-blue-900/40";
      case "mentor":
        return "border-green-400 bg-green-100 dark:border-green-600 dark:bg-green-900/40";
      default:
        return "border-gray-400 bg-gray-100 dark:border-gray-500 dark:bg-gray-700";
    }
  };

  return (
    <div
      ref={setNodeRef}
      className={`
        border-2 border-dashed rounded-lg p-3 min-h-[80px] transition-colors duration-150
        ${getRoleColor()}
        ${getHoverColor()}
        ${isOverColor()}
        ${!canDrop ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
      `}
    >
      <div className="flex items-center gap-2 mb-2">
        {getRoleIcon()}
        <h4 className="font-medium text-gray-900 dark:text-white text-sm">
          {getRoleTitle()}
        </h4>
        {role === "classIncharge" && assignedStaff && (
          <span className="text-xs bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 px-1.5 py-0.5 rounded">
            ✓
          </span>
        )}
        {role === "mentor" && assignedStaff && assignedStaff.length > 0 && (
          <span className="text-xs bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 px-1.5 py-0.5 rounded">
            {assignedStaff.length}
          </span>
        )}
      </div>

      <div className="space-y-1">
        {role === "classIncharge" ? (
          assignedStaff ? (
            <div className="relative">
              <DraggableStaff
                staff={assignedStaff}
                isAssigned={true}
                hasMultipleRoles={allAssignments[section._id]?.mentors?.some(
                  (m) => m._id === assignedStaff._id
                )}
                allowReassignment={true}
              />
              <button
                onClick={() =>
                  onRemoveStaff(section._id, "classIncharge", assignedStaff._id)
                }
                className="absolute top-0 right-0 p-2 text-red-500 hover:text-red-700 hover:bg-red-100 rounded-full transition-colors"
                title="Remove"
              >
                <Plus className="rotate-45" size={16} />
              </button>
            </div>
          ) : (
            <div className="text-center text-gray-400 py-2">
              <p className="text-xs">Drop here</p>
            </div>
          )
        ) : assignedStaff && assignedStaff.length > 0 ? (
          <div className="space-y-1">
            {assignedStaff.map((staff) => (
              <div key={staff._id} className="relative">
                <DraggableStaff
                  staff={staff}
                  isAssigned={true}
                  hasMultipleRoles={
                    allAssignments[section._id]?.classIncharge?._id ===
                    staff._id
                  }
                  allowReassignment={true}
                />
                <button
                  onClick={() =>
                    onRemoveStaff(section._id, "mentor", staff._id)
                  }
                  className="absolute top-0 right-0 p-2 text-red-500 hover:text-red-700 hover:bg-red-100 rounded-full transition-colors"
                  title="Remove"
                >
                  <Plus className="rotate-45" size={16} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center text-gray-400 py-2">
            <p className="text-xs">Drop mentors</p>
          </div>
        )}
      </div>
    </div>
  );
};

DroppableSection.propTypes = {
  section: PropTypes.shape({
    _id: PropTypes.string.isRequired,
  }).isRequired,
  assignedStaff: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
  role: PropTypes.oneOf(["classIncharge", "mentor"]).isRequired,
  onRemoveStaff: PropTypes.func.isRequired,
  canDrop: PropTypes.bool,
  allAssignments: PropTypes.object,
};

export default DroppableSection;
