import AdminAttendancePage from "@/app/admin/attendance/page";

export default function TeacherAttendancePage() {
  // Reuses the shared Attendance workspace; server APIs enforce Teacher's assigned classes.
  return <AdminAttendancePage />;
}
