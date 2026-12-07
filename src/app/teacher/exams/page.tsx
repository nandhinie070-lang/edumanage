import AdminExamsPage from "@/app/admin/exams/page";

export default function TeacherExamsPage() {
  // Reuses the shared Exams & Marks workspace; server APIs enforce Teacher's assigned classes/subjects.
  return <AdminExamsPage />;
}
