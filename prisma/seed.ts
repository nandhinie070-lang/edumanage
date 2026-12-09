import { PrismaClient, Role, AttendanceStatus, ExamType, FeeStatus, PaymentMethod, Gender } from "@prisma/client";
import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding EduManage PostgreSQL database...");

  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@edumanage.edu";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "Admin@123456";
  const adminName = process.env.SEED_ADMIN_NAME || "Dr. Eleanor Vance";

  const adminHash = await bcrypt.hash(adminPassword, 12);
  const studentHash = await bcrypt.hash("Student@123", 12);

  // 1. Admin User
  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { name: adminName, role: Role.ADMIN, isActive: true },
    create: {
      email: adminEmail,
      name: adminName,
      passwordHash: adminHash,
      role: Role.ADMIN,
      isActive: true,
      isSampleData: false,
    },
  });

  // 2. Grading Rules (Configurable)
  const gradingRules = [
    { grade: "A+", minPercentage: 90, maxPercentage: 100, gradePoint: 4.0, description: "Outstanding" },
    { grade: "A", minPercentage: 80, maxPercentage: 89.99, gradePoint: 3.7, description: "Excellent" },
    { grade: "B+", minPercentage: 75, maxPercentage: 79.99, gradePoint: 3.3, description: "Very Good" },
    { grade: "B", minPercentage: 70, maxPercentage: 74.99, gradePoint: 3.0, description: "Good" },
    { grade: "C", minPercentage: 60, maxPercentage: 69.99, gradePoint: 2.0, description: "Satisfactory" },
    { grade: "D", minPercentage: 50, maxPercentage: 59.99, gradePoint: 1.0, description: "Pass" },
    { grade: "F", minPercentage: 0, maxPercentage: 49.99, gradePoint: 0.0, description: "Needs Improvement" },
  ];

  for (const rule of gradingRules) {
    await prisma.gradingRule.upsert({
      where: { grade: rule.grade },
      update: rule,
      create: rule,
    });
  }

  // 3. Sample Teachers
  const teacherDefs = [
    {
      email: "robert.chen@edumanage.edu",
      name: "Prof. Robert Chen",
      employeeId: "TCH-1001",
      qualification: "M.Sc. Applied Mathematics",
      specialization: "Mathematics & Statistics",
      phone: "+1-555-0101",
    },
    {
      email: "sarah.jenkins@edumanage.edu",
      name: "Dr. Sarah Jenkins",
      employeeId: "TCH-1002",
      qualification: "Ph.D. Physics",
      specialization: "Physics & Laboratory Sciences",
      phone: "+1-555-0102",
    },
    {
      email: "marcus.wright@edumanage.edu",
      name: "Marcus Wright",
      employeeId: "TCH-1003",
      qualification: "M.A. English Literature",
      specialization: "English & Computer Science",
      phone: "+1-555-0103",
    },
  ];

  const teachers = [];
  for (const t of teacherDefs) {
    const teacherPassword =
      process.env.SEED_TEACHER_PASSWORD || randomBytes(16).toString("hex");
    const teacherHash = await bcrypt.hash(teacherPassword, 12);

    const user = await prisma.user.upsert({
      where: { email: t.email },
      update: { name: t.name, role: Role.TEACHER },
      create: {
        email: t.email,
        name: t.name,
        passwordHash: teacherHash,
        role: Role.TEACHER,
        isSampleData: true,
      },
    });
    const teacher = await prisma.teacher.upsert({
      where: { employeeId: t.employeeId },
      update: {
        qualification: t.qualification,
        specialization: t.specialization,
        phone: t.phone,
      },
      create: {
        userId: user.id,
        employeeId: t.employeeId,
        qualification: t.qualification,
        specialization: t.specialization,
        phone: t.phone,
        isSampleData: true,
      },
    });
    teachers.push({ user, teacher });
  }

  // 4. Classes
  const classDefs = [
    { name: "Grade 10", section: "A", academicYear: "2026-2027", roomNumber: "Room 201", classTeacherId: teachers[0].teacher.id },
    { name: "Grade 10", section: "B", academicYear: "2026-2027", roomNumber: "Room 202", classTeacherId: teachers[1].teacher.id },
    { name: "Grade 11", section: "A", academicYear: "2026-2027", roomNumber: "Room 301", classTeacherId: teachers[2].teacher.id },
  ];

  const classes: { id: string; name: string; section: string }[] = [];
  for (const c of classDefs) {
    const cls = await prisma.class.upsert({
      where: {
        name_section_academicYear: {
          name: c.name,
          section: c.section,
          academicYear: c.academicYear,
        },
      },
      update: { roomNumber: c.roomNumber, classTeacherId: c.classTeacherId },
      create: c,
    });
    classes.push(cls);
  }

  // 5. Subjects
  const subjectDefs = [
    { code: "MATH101", name: "Mathematics", maxMarks: 100, passMarks: 40, classId: classes[0].id, teacherId: teachers[0].teacher.id },
    { code: "PHYS101", name: "Physics", maxMarks: 100, passMarks: 40, classId: classes[0].id, teacherId: teachers[1].teacher.id },
    { code: "ENG101", name: "English Literature", maxMarks: 100, passMarks: 40, classId: classes[0].id, teacherId: teachers[2].teacher.id },
    { code: "MATH102", name: "Mathematics", maxMarks: 100, passMarks: 40, classId: classes[1].id, teacherId: teachers[0].teacher.id },
    { code: "PHYS102", name: "Physics", maxMarks: 100, passMarks: 40, classId: classes[1].id, teacherId: teachers[1].teacher.id },
    { code: "CS201", name: "Computer Science", maxMarks: 100, passMarks: 40, classId: classes[2].id, teacherId: teachers[2].teacher.id },
  ];

  const subjects = [];
  for (const s of subjectDefs) {
    const sub = await prisma.subject.upsert({
      where: { code_classId: { code: s.code, classId: s.classId } },
      update: { name: s.name, teacherId: s.teacherId, maxMarks: s.maxMarks, passMarks: s.passMarks },
      create: s,
    });
    subjects.push(sub);
  }

  // 6. Sample Students
  const studentDefs = [
    { email: "emma.wilson@edumanage.edu", name: "Emma Wilson", rollNumber: "10A-01", admissionNo: "ADM-2026-001", gender: Gender.FEMALE, classId: classes[0].id, guardianName: "David Wilson", guardianPhone: "+1-555-0201" },
    { email: "liam.patel@edumanage.edu", name: "Liam Patel", rollNumber: "10A-02", admissionNo: "ADM-2026-002", gender: Gender.MALE, classId: classes[0].id, guardianName: "Priya Patel", guardianPhone: "+1-555-0202" },
    { email: "sophia.kim@edumanage.edu", name: "Sophia Kim", rollNumber: "10A-03", admissionNo: "ADM-2026-003", gender: Gender.FEMALE, classId: classes[0].id, guardianName: "Daniel Kim", guardianPhone: "+1-555-0203" },
    { email: "noah.garcia@edumanage.edu", name: "Noah Garcia", rollNumber: "10A-04", admissionNo: "ADM-2026-004", gender: Gender.MALE, classId: classes[0].id, guardianName: "Elena Garcia", guardianPhone: "+1-555-0204" },
    { email: "olivia.brooks@edumanage.edu", name: "Olivia Brooks", rollNumber: "10B-01", admissionNo: "ADM-2026-005", gender: Gender.FEMALE, classId: classes[1].id, guardianName: "Mark Brooks", guardianPhone: "+1-555-0205" },
    { email: "ethan.nguyen@edumanage.edu", name: "Ethan Nguyen", rollNumber: "10B-02", admissionNo: "ADM-2026-006", gender: Gender.MALE, classId: classes[1].id, guardianName: "Linh Nguyen", guardianPhone: "+1-555-0206" },
    { email: "ava.thompson@edumanage.edu", name: "Ava Thompson", rollNumber: "11A-01", admissionNo: "ADM-2026-007", gender: Gender.FEMALE, classId: classes[2].id, guardianName: "Claire Thompson", guardianPhone: "+1-555-0207" },
    { email: "lucas.miller@edumanage.edu", name: "Lucas Miller", rollNumber: "11A-02", admissionNo: "ADM-2026-008", gender: Gender.MALE, classId: classes[2].id, guardianName: "Robert Miller", guardianPhone: "+1-555-0208" },
  ];

  const students = [];
  for (const st of studentDefs) {
    const user = await prisma.user.upsert({
      where: { email: st.email },
      update: { name: st.name, role: Role.STUDENT },
      create: {
        email: st.email,
        name: st.name,
        passwordHash: studentHash,
        role: Role.STUDENT,
        isSampleData: true,
      },
    });
    const student = await prisma.student.upsert({
      where: { rollNumber: st.rollNumber },
      update: { classId: st.classId, guardianName: st.guardianName, guardianPhone: st.guardianPhone },
      create: {
        userId: user.id,
        rollNumber: st.rollNumber,
        admissionNo: st.admissionNo,
        gender: st.gender,
        classId: st.classId,
        guardianName: st.guardianName,
        guardianPhone: st.guardianPhone,
        dateOfBirth: new Date("2010-05-15"),
        address: "123 Academic Way, Springfield",
        phone: "+1-555-0300",
        isSampleData: true,
      },
    });
    students.push({ user, student });
  }

  // 7. Sample Attendance (last 5 school days for Grade 10-A)
  const grade10ASubjects = subjects.filter((s) => s.classId === classes[0].id);
  const grade10AStudents = students.filter((s) => s.student.classId === classes[0].id);
  const statuses: AttendanceStatus[] = [
    AttendanceStatus.PRESENT,
    AttendanceStatus.PRESENT,
    AttendanceStatus.PRESENT,
    AttendanceStatus.LATE,
    AttendanceStatus.ABSENT,
  ];

  for (let dayOffset = 1; dayOffset <= 5; dayOffset++) {
    const d = new Date();
    d.setDate(d.getDate() - dayOffset);
    const dateOnly = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));

    for (let i = 0; i < grade10AStudents.length; i++) {
      const st = grade10AStudents[i];
      const sub = grade10ASubjects[0];
      const status = statuses[(i + dayOffset) % statuses.length];
      await prisma.attendance.upsert({
        where: {
          studentId_date_subjectId: {
            studentId: st.student.id,
            date: dateOnly,
            subjectId: sub.id,
          },
        },
        update: { status },
        create: {
          studentId: st.student.id,
          classId: classes[0].id,
          subjectId: sub.id,
          date: dateOnly,
          status,
          markedById: teachers[0].user.id,
        },
      });
    }
  }

  // 8. Sample Examination & Results
  let midterm = await prisma.examination.findFirst({
    where: { title: "Midterm Examination 2026", classId: classes[0].id },
  });
  if (!midterm) {
    midterm = await prisma.examination.create({
      data: {
        title: "Midterm Examination 2026",
        examType: ExamType.MIDTERM,
        classId: classes[0].id,
        startDate: new Date("2026-10-10"),
        endDate: new Date("2026-10-20"),
        description: "First semester midterm assessment for Grade 10 Section A",
        isPublished: true,
        createdById: admin.id,
      },
    });
  }

  const sampleMarks = [92, 84, 78, 66];
  for (let i = 0; i < grade10AStudents.length; i++) {
    for (let j = 0; j < grade10ASubjects.length; j++) {
      const marks = Math.min(100, sampleMarks[i % sampleMarks.length] + ((j * 3) % 8) - 2);
      await prisma.result.upsert({
        where: {
          examinationId_studentId_subjectId: {
            examinationId: midterm.id,
            studentId: grade10AStudents[i].student.id,
            subjectId: grade10ASubjects[j].id,
          },
        },
        update: { marksObtained: marks },
        create: {
          examinationId: midterm.id,
          studentId: grade10AStudents[i].student.id,
          subjectId: grade10ASubjects[j].id,
          marksObtained: marks,
          maxMarks: grade10ASubjects[j].maxMarks,
          enteredById: teachers[0].user.id,
          remarks: marks >= 85 ? "Excellent performance" : "Keep up the steady work",
        },
      });
    }
  }

  // 9. Sample Fee Categories, Fees & Payments
  const tuitionCat = await prisma.feeCategory.upsert({
    where: { name: "Tuition Fee" },
    update: {},
    create: { name: "Tuition Fee", description: "Annual academic tuition fee", defaultAmount: 2500 },
  });
  const labCat = await prisma.feeCategory.upsert({
    where: { name: "Laboratory Fee" },
    update: {},
    create: { name: "Laboratory Fee", description: "Science & computer laboratory access", defaultAmount: 450 },
  });

  const existingFeesCount = await prisma.fee.count({ where: { isSampleData: true } });
  if (existingFeesCount === 0) {
    for (let i = 0; i < students.length; i++) {
      const st = students[i].student;
      const isPaid = i % 3 === 0;
      const isPartial = i % 3 === 1;
      const total = 2500;
      const paid = isPaid ? 2500 : isPartial ? 1250 : 0;
      const pending = total - paid;
      const status = isPaid ? FeeStatus.PAID : isPartial ? FeeStatus.PARTIAL : FeeStatus.PENDING;

      const fee = await prisma.fee.create({
        data: {
          studentId: st.id,
          categoryId: tuitionCat.id,
          title: "Fall 2026 Tuition Fee (Sample)",
          totalAmount: total,
          paidAmount: paid,
          pendingAmount: pending,
          dueDate: new Date("2026-12-31"),
          status,
          academicYear: "2026-2027",
          isSampleData: true,
        },
      });

      if (paid > 0) {
        await prisma.feePayment.create({
          data: {
            feeId: fee.id,
            amount: paid,
            paymentMethod: PaymentMethod.ONLINE_DEMO,
            transactionRef: `DEMO-TXN-${1000 + i}`,
            notes: "Sample demonstration payment record",
            recordedById: admin.id,
            isSampleData: true,
          },
        });
      }

      await prisma.fee.create({
        data: {
          studentId: st.id,
          categoryId: labCat.id,
          title: "Science Lab Fee 2026 (Sample)",
          totalAmount: 450,
          paidAmount: 0,
          pendingAmount: 450,
          dueDate: new Date("2026-12-20"),
          status: FeeStatus.PENDING,
          academicYear: "2026-2027",
          isSampleData: true,
        },
      });
    }
  }

  console.log("EduManage seed completed successfully!");
  console.log(`Admin account ready: ${adminEmail}`);
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
