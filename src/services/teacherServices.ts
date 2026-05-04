import { prisma } from "../../lib/prisma";

export const addTeacher = async ({
  name,
  phoneNumber,
  subjectId,
}: {
  name: string;
  phoneNumber: string;
  subjectId: number;
}) => {
  try {
    const subject = await prisma.subject.findUnique({
      where: { id: subjectId },
    });
    if (!subject) {
      return {
        statusCode: 404,
        message: "Subject not found",
        data: null,
      };
    }
    const teacher = await prisma.teacher.create({
      data: {
        name,
        phoneNumber,
        subjectId,
      },
    });
    if (!teacher) {
      return {
        statusCode: 400,
        message: "Failed to add teacher",
        data: null,
      };
    }
    return {
      statusCode: 201,
      message: "Teacher added successfully",
      data: teacher,
    };
  } catch (error) {
    return {
      statusCode: 500,
      message: "An error occurred while adding the teacher",
      data: null,
    };
  }
};

export const getTeacher = async () => {
    try {
        // جلب المدرسين مع المادة والمجموعات والحصص
        const teachers = await prisma.teacher.findMany({
            include: {
                subject: true, // جلب اسم المادة
                groups: {
                    include: {
                        lessons: {
                            select: {
                                priceTeacher: true,
                                priceCenter: true,
                                _count: {
                                    select: {
                                        attendance: true, // عدد الطلاب الحاضرين
                                    }
                                }
                            }
                        },
                        _count: {
                            select: {
                                students: true, // عدد الطلاب في المجموعة
                            }
                        }
                    }
                }
            }
        });

        // معالجة البيانات واستخراج الإحصائيات
        const teachersStats = teachers.map((teacher) => {
            let totalStudents = 0;
            let totalGroups = teacher.groups.length;
            let totalLessons = 0;
            let totalRevenue = 0;
            let totalTeacherProfit = 0;
            let totalCenterProfit = 0;
            
            let totalLessonPriceSum = 0; // مجموع سعر الحصة (مدرس + سنتر)
            let lessonsCounter = 0;

            const groupNames = teacher.groups.map(g => g.name);

            // حساب عدد السنوات الدراسية المختلفة التي يدرسها المدرس
            const uniqueAcademicYears = new Set(
                teacher.groups.map(g => g.academicYearId)
            ).size;

            teacher.groups.forEach((group) => {
                totalStudents += group._count?.students || 0;
                totalLessons += group.lessons.length;

                group.lessons.forEach((lesson) => {
                    const studentsCount = lesson._count?.attendance || 0;
                    const teacherPrice = lesson.priceTeacher || 0;
                    const centerPrice = lesson.priceCenter || 0;

                    // إجمالي الأرباح للدرس الواحد (سعر السنتر + سعر المدرس * عدد الطلاب الحاضرين)
                    totalRevenue += (teacherPrice + centerPrice) * studentsCount;
                    
                    // إجمالي المكسب للمدرس والسنتر
                    totalTeacherProfit += teacherPrice * studentsCount;
                    totalCenterProfit += centerPrice * studentsCount;

                    // تجميع الأسعار لحساب المتوسط
                    totalLessonPriceSum += (teacherPrice + centerPrice);
                    lessonsCounter += 1;
                });
            });

            // حساب المعدل (Average)
            const averageLessonPrice = lessonsCounter > 0 ? totalLessonPriceSum / lessonsCounter : 0;

            return {
                id: teacher.id,
                name: teacher.name,
                phone: teacher.phoneNumber,
                subjectName: teacher.subject?.name,
                totalStudents,
                totalGroups,
                totalLessons,
                totalAcademicYears: uniqueAcademicYears,
                averageLessonPrice, // معدل ثمن الحصة
                totalRevenue,       // إجمالي الإيرادات
                totalTeacherProfit, // إجمالي مكسب المدرس
                totalCenterProfit,  // إجمالي مكسب السنتر
                groupNames          // أسماء المجموعات
            };
        });

        return {
            statusCode: 200,
            message: "Teachers retrieved successfully",
            data: teachersStats,
        };
    } catch (error) {
        console.error("Error retrieving teachers:", error);
        return {
            statusCode: 500,
            message: "An error occurred while retrieving the teachers",
            data: null,
        };
    }
};

export const getTeacherById = async (id: number) => {
  try {
    const teacher = await prisma.teacher.findUnique({
      where: { id },
    });
    if (!teacher) {
      return {
        statusCode: 404,
        message: "Teacher not found",
        data: null,
      };
    }
    return {
      statusCode: 200,
      message: "Teacher retrieved successfully",
      data: teacher,
    };
  } catch (error) {
    return {
      statusCode: 500,
      message: "An error occurred while retrieving the teacher",
      data: null,
    };
  }
};
