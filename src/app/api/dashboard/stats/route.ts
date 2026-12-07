import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, requireApiAuth } from "@/lib/rbac";

export async function GET() {
  const auth = await requireApiAuth();
  if ("error" in auth) return auth.error;
  const { user } = auth;

  try {
    if (user.role === "ADMIN") {
      const [
        totalStudents,
        totalTeachers,
        totalClasses,
        totalSubjects,
        attendanceCounts,
        feeAgg,
        overdueFees,
        totalExams,
        publishedExams,
        classesWithCounts,
        recentAttendance,
        feeStatusGroups,
      ] = await Promise.all([
        prisma.student.count(),
        prisma.teacher.count(),
        prisma.class.count(),
        prisma.subject.count(),
        prisma.attendance.groupBy({
          by: ["status"],
          _count: { _all: true },
        }),
        prisma.fee.aggregate({
          _sum: { totalAmount: true, paidAmount: true, pendingAmount: true },
        }),
        prisma.fee.count({
          where: {
            status: { in: ["PENDING", "PARTIAL", "OVERDUE"] },
            dueDate: { lt: new Date() },
          },
        }),
        prisma.examination.count(),
        prisma.examination.count({ where: { isPublished: true } }),
        prisma.class.findMany({
          select: {
            id: true,
            name: true,
            section: true,
            _count: { select: { students: true } },
          },
          orderBy: [{ name: "asc" }, { section: "asc" }],
        }),
        prisma.attendance.groupBy({
          by: ["date", "status"],
          _count: { _all: true },
          orderBy: { date: "asc" },
          take: 30,
        }),
        prisma.fee.groupBy({
          by: ["status"],
          _count: { _all: true },
          _sum: { totalAmount: true },
        }),
      ]);

      const attMap = { PRESENT: 0, ABSENT: 0, LATE: 0 };
      for (const row of attendanceCounts) {
        attMap[row.status] = row._count._all;
      }
      const totalAtt = attMap.PRESENT + attMap.ABSENT + attMap.LATE;
      const overallAttendanceRate =
        totalAtt > 0 ? Math.round(((attMap.PRESENT + attMap.LATE) / totalAtt) * 1000) / 10 : 0;

      // Aggregate attendance trend by date
      const trendByDate = new Map<string, { date: string; present: number; absent: number; late: number }>();
      for (const row of recentAttendance) {
        const key = row.date.toISOString().slice(0, 10);
        const entry = trendByDate.get(key) || { date: key, present: 0, absent: 0, late: 0 };
        if (row.status === "PRESENT") entry.present += row._count._all;
        if (row.status === "ABSENT") entry.absent += row._count._all;
        if (row.status === "LATE") entry.late += row._count._all;
        trendByDate.set(key, entry);
      }

      return apiSuccess({
        role: "ADMIN",
        kpis: {
          totalStudents,
          totalTeachers,
          totalClasses,
          totalSubjects,
          overallAttendanceRate,
          totalFeeBilled: feeAgg._sum.totalAmount ?? 0,
          totalFeeCollected: feeAgg._sum.paidAmount ?? 0,
          totalFeePending: feeAgg._sum.pendingAmount ?? 0,
          overdueFees,
          totalExams,
          publishedExams,
        },
        charts: {
          classDistribution: classesWithCounts.map((c) => ({
            name: `${c.name} - ${c.section}`,
            students: c._count.students,
          })),
          attendanceTrend: Array.from(trendByDate.values()).slice(-10),
          feeBreakdown: feeStatusGroups.map((f) => ({
            status: f.status,
            count: f._count._all,
            amount: f._sum.totalAmount ?? 0,
          })),
        },
      });
    }

    if (user.role === "TEACHER") {
      if (!user.teacherId) {
        return apiError("Teacher profile not found", 404);
      }

      const [assignedSubjects, homeroomClasses] = await Promise.all([
        prisma.subject.findMany({
          where: { teacherId: user.teacherId },
          include: { class: true },
        }),
        prisma.class.findMany({
          where: { classTeacherId: user.teacherId },
        }),
      ]);

      const classIds = Array.from(
        new Set([
          ...assignedSubjects.map((s) => s.classId),
          ...homeroomClasses.map((c) => c.id),
        ])
      );

      const [studentCount, examCount, attendanceCounts] = await Promise.all([
        prisma.student.count({ where: { classId: { in: classIds } } }),
        prisma.examination.count({ where: { classId: { in: classIds } } }),
        prisma.attendance.groupBy({
          by: ["status"],
          where: { classId: { in: classIds } },
          _count: { _all: true },
        }),
      ]);

      const attMap = { PRESENT: 0, ABSENT: 0, LATE: 0 };
      for (const row of attendanceCounts) {
        attMap[row.status] = row._count._all;
      }
      const totalAtt = attMap.PRESENT + attMap.ABSENT + attMap.LATE;
      const attendanceRate =
        totalAtt > 0 ? Math.round(((attMap.PRESENT + attMap.LATE) / totalAtt) * 1000) / 10 : 0;

      return apiSuccess({
        role: "TEACHER",
        kpis: {
          assignedClasses: classIds.length,
          assignedSubjects: assignedSubjects.length,
          totalStudents: studentCount,
          totalExams: examCount,
          attendanceRate,
        },
        assignedSubjects,
        homeroomClasses,
      });
    }

    // STUDENT
    if (!user.studentId) {
      return apiError("Student profile not found", 404);
    }

    const [student, attendanceRows, results, fees] = await Promise.all([
      prisma.student.findUnique({
        where: { id: user.studentId },
        include: {
          user: { select: { name: true, email: true } },
          class: {
            include: {
              classTeacher: { include: { user: { select: { name: true } } } },
              subjects: { include: { teacher: { include: { user: { select: { name: true } } } } } },
            },
          },
        },
      }),
      prisma.attendance.findMany({
        where: { studentId: user.studentId },
        include: { subject: { select: { id: true, name: true, code: true } } },
        orderBy: { date: "desc" },
      }),
      prisma.result.findMany({
        where: {
          studentId: user.studentId,
          examination: { isPublished: true },
        },
        include: {
          examination: { select: { id: true, title: true, examType: true, startDate: true } },
          subject: { select: { id: true, name: true, code: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.fee.findMany({
        where: { studentId: user.studentId },
        include: { category: true, payments: true },
        orderBy: { dueDate: "asc" },
      }),
    ]);

    const present = attendanceRows.filter((a) => a.status === "PRESENT").length;
    const late = attendanceRows.filter((a) => a.status === "LATE").length;
    const absent = attendanceRows.filter((a) => a.status === "ABSENT").length;
    const totalAtt = attendanceRows.length;
    const attendanceRate =
      totalAtt > 0 ? Math.round(((present + late) / totalAtt) * 1000) / 10 : 0;

    const totalMarks = results.reduce((acc, r) => acc + r.marksObtained, 0);
    const totalMax = results.reduce((acc, r) => acc + r.maxMarks, 0);
    const averagePercentage = totalMax > 0 ? Math.round((totalMarks / totalMax) * 1000) / 10 : 0;

    const totalFee = fees.reduce((acc, f) => acc + f.totalAmount, 0);
    const paidFee = fees.reduce((acc, f) => acc + f.paidAmount, 0);
    const pendingFee = fees.reduce((acc, f) => acc + f.pendingAmount, 0);

    return apiSuccess({
      role: "STUDENT",
      student,
      kpis: {
        attendanceRate,
        present,
        late,
        absent,
        totalClassesAttended: totalAtt,
        averagePercentage,
        totalExamsTaken: new Set(results.map((r) => r.examinationId)).size,
        totalFee,
        paidFee,
        pendingFee,
      },
      recentAttendance: attendanceRows.slice(0, 10),
      recentResults: results,
      fees,
    });
  } catch (err) {
    console.error("Dashboard stats error:", err);
    return apiError("Failed to load dashboard statistics", 500);
  }
}
