import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { User, GripVertical } from "lucide-react";
import PropTypes from "prop-types";

const DraggableStaff = ({
  staff,
  isDisabled = false,
  isAssigned = false,
  hasMultipleRoles = false,
  allowReassignment = false,
}) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: `staff-${staff._id}`,
      disabled: isDisabled || (isAssigned && !allowReassignment),
      data: {
        type: "staff",
        staff: staff,
      },
    });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.3 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-2 ${
        isAssigned
          ? "cursor-default opacity-75"
          : isDisabled
          ? "opacity-50 cursor-not-allowed"
          : "cursor-grab active:cursor-grabbing hover:shadow-md select-none"
      } ${isDragging ? "shadow-lg" : "shadow-sm"} ${
        hasMultipleRoles ? "border-l-4 border-l-purple-500" : ""
      } transition-shadow duration-150`}
      {...attributes}
      {...listeners}
    >
      <div className="flex items-center gap-2">
        {!isAssigned && (
          <GripVertical className="text-gray-400 flex-shrink-0" size={14} />
        )}
        <User className="text-blue-500 flex-shrink-0" size={16} />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
            {staff.staff_name}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {staff.staff_id}
          </p>
        </div>
        <div className="flex-shrink-0">
          {staff.isHod && (
            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200">
              HOD
            </span>
          )}
          {staff.isClassIncharge && (
            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
              CI
            </span>
          )}
          {staff.isMentor && (
            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
              M
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

DraggableStaff.propTypes = {
  staff: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    staff_name: PropTypes.string.isRequired,
    staff_id: PropTypes.string.isRequired,
    isHod: PropTypes.bool,
    isClassIncharge: PropTypes.bool,
    isMentor: PropTypes.bool,
  }).isRequired,
  isDisabled: PropTypes.bool,
  isAssigned: PropTypes.bool,
  hasMultipleRoles: PropTypes.bool,
  allowReassignment: PropTypes.bool,
};

export default DraggableStaff;
