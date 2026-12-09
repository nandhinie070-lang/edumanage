import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Full name must be at least 2 characters").max(100),
    email: z.string().trim().email("Please enter a valid email address"),
    password: z.string().min(6, "Password must be at least 6 characters").max(128),
    confirmPassword: z.string().min(6, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const studentCreateSchema = z.object({
  name: z.string().min(2, "Full name is required"),
  email: z.string().email("Valid email is required"),
  password: z.string().min(6, "Password must be at least 6 characters").optional(),
  rollNumber: z.string().min(1, "Roll number is required"),
  admissionNo: z.string().min(1, "Admission number is required"),
  dateOfBirth: z.string().optional().nullable(),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]).optional().nullable(),
  phone: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  guardianName: z.string().optional().nullable(),
  guardianPhone: z.string().optional().nullable(),
  classId: z.string().optional().nullable(),
  status: z.enum(["ACTIVE", "INACTIVE", "GRADUATED", "SUSPENDED"]).optional(),
});

export const studentUpdateSchema = studentCreateSchema.partial();

export const teacherCreateSchema = z.object({
  name: z.string().min(2, "Full name is required"),
  email: z.string().email("Valid email is required"),
  password: z.string().min(8, "Initial password must be at least 8 characters").max(128),
  employeeId: z.string().min(1, "Employee ID is required"),
  qualification: z.string().optional().nullable(),
  specialization: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  status: z.enum(["ACTIVE", "ON_LEAVE", "INACTIVE"]).optional(),
  subjectIds: z.array(z.string()).optional(),
  classIds: z.array(z.string()).optional(),
});

export const teacherUpdateSchema = teacherCreateSchema.partial();

export const teacherPasswordResetSchema = z
  .object({
    newPassword: z.string().min(8, "New password must be at least 8 characters").max(128),
    confirmPassword: z.string().min(8, "Please confirm the new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const classSchema = z.object({
  name: z.string().min(1, "Class name is required"),
  section: z.string().min(1, "Section is required"),
  academicYear: z.string().min(4, "Academic year is required").default("2026-2027"),
  roomNumber: z.string().optional().nullable(),
  capacity: z.coerce.number().int().min(1).max(500).default(40),
  description: z.string().optional().nullable(),
  classTeacherId: z.string().optional().nullable(),
});

export const subjectSchema = z.object({
  code: z.string().min(1, "Subject code is required"),
  name: z.string().min(1, "Subject name is required"),
  description: z.string().optional().nullable(),
  maxMarks: z.coerce.number().int().min(1).max(1000).default(100),
  passMarks: z.coerce.number().int().min(0).max(1000).default(40),
  classId: z.string().min(1, "Class is required"),
  teacherId: z.string().optional().nullable(),
});

export const attendanceEntrySchema = z.object({
  studentId: z.string().min(1),
  status: z.enum(["PRESENT", "ABSENT", "LATE"]),
  remarks: z.string().optional().nullable(),
});

export const attendanceBulkSchema = z.object({
  classId: z.string().min(1, "Class is required"),
  subjectId: z.string().optional().nullable(),
  date: z.string().min(1, "Date is required"),
  entries: z.array(attendanceEntrySchema).min(1, "At least one attendance entry is required"),
});

export const examinationSchema = z.object({
  title: z.string().min(2, "Exam title is required"),
  examType: z.enum(["UNIT_TEST", "MIDTERM", "FINAL", "QUIZ", "PRACTICAL"]),
  classId: z.string().min(1, "Class is required"),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  description: z.string().optional().nullable(),
  isPublished: z.boolean().optional().default(false),
});

export const resultEntrySchema = z.object({
  examinationId: z.string().min(1, "Examination is required"),
  subjectId: z.string().min(1, "Subject is required"),
  entries: z
    .array(
      z.object({
        studentId: z.string().min(1),
        marksObtained: z.coerce.number().min(0, "Marks cannot be negative"),
        maxMarks: z.coerce.number().min(1, "Max marks must be positive"),
        remarks: z.string().optional().nullable(),
      })
    )
    .min(1),
});

export const gradingRuleSchema = z.object({
  grade: z.string().min(1, "Grade label is required"),
  minPercentage: z.coerce.number().min(0).max(100),
  maxPercentage: z.coerce.number().min(0).max(100),
  gradePoint: z.coerce.number().min(0).max(10),
  description: z.string().optional().nullable(),
});

export const feeCategorySchema = z.object({
  name: z.string().min(2, "Category name is required"),
  description: z.string().optional().nullable(),
  defaultAmount: z.coerce.number().min(0, "Amount must be non-negative"),
});

export const feeCreateSchema = z.object({
  studentId: z.string().min(1, "Student is required"),
  categoryId: z.string().min(1, "Fee category is required"),
  title: z.string().min(2, "Fee title is required"),
  totalAmount: z.coerce.number().positive("Total amount must be positive"),
  dueDate: z.string().min(1, "Due date is required"),
  academicYear: z.string().default("2026-2027"),
});

export const feePaymentSchema = z.object({
  feeId: z.string().min(1, "Fee record is required"),
  amount: z.coerce.number().positive("Payment amount must be positive"),
  paymentMethod: z.enum(["CASH", "BANK_TRANSFER", "CARD", "ONLINE_DEMO"]),
  transactionRef: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export const contactSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email is required"),
  subject: z.string().min(3, "Subject is required"),
  message: z.string().min(10, "Message must be at least 10 characters"),
});
