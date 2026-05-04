import { prisma } from "../../lib/prisma";

export const addSubject = async ({
  name,
}: {
  name: string;
}) => {
    try {
        const subject = await prisma.subject.create({
            data: {
                name,
            },
        });
        if (!subject) {
            return {
                statusCode: 400,
                message: "Failed to add subject",
                data: null,
            };
        }
        return {
            statusCode: 201,
            message: "Subject added successfully",
            data: subject,
        };
    } catch (error) {
        return {
            statusCode: 500,
            message: "An error occurred while adding the subject",
            data: null,
        };
    }
};

export const getSubjects = async () => {
    try {
        const subjects = await prisma.subject.findMany({
            include: {
                teachers: {
                    include: {
                        groups: {
                            include: {
                                // جلب عدد الطلاب في كل مجموعة
                                _count: {
                                    select: {
                                        students: true,
                                    }
                                },
                                // جلب الحصص وتكاليفها وعدد الحضور
                                lessons: {
                                    select: {
                                        priceTeacher: true,
                                        priceCenter: true,
                                        _count: {
                                            select: {
                                                attendance: true, // عدد الطلاب الحاضرين في الحصة
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        });

        // معالجة البيانات واستخراج الإحصائيات
        const subjectsWithStats = subjects.map((subject) => {
            let totalStudents = 0;
            let totalGroups = 0;
            let totalRevenue = 0;
            let netprofit = 0;
            let teacherNames: string[] = [];

            subject.teachers.forEach((teacher) => {
                teacherNames.push(teacher.name); // إضافة اسم المدرس

                teacher.groups.forEach((group) => {
                    totalGroups += 1;
                    totalStudents += group._count?.students || 0;

                    // حساب الإيرادات من الحصص (سعر الحصة للمدرس + سعر الحصة للسنتر * عدد الطلاب الحاضرين)
                    group.lessons.forEach((lesson: any) => {
                        const studentsCount = lesson._count?.attendance || 0;
                        const lessonRevenue = (lesson.priceTeacher + lesson.priceCenter) * studentsCount;
                        const lessonNetProfit = lesson.priceCenter * studentsCount;
                        totalRevenue += lessonRevenue;
                        netprofit += lessonNetProfit;
                    });
                });
            });

            return {
                id: subject.id,
                name: subject.name,
                teachers: teacherNames,
                totalStudents,
                totalGroups,
                totalRevenue,
                netprofit: netprofit
            };
        });

        return {
            statusCode: 200,
            message: "Subjects retrieved successfully",
            data: subjectsWithStats,
        };

    } catch (error) {
        console.error("Error retrieving subjects:", error);
        return {
            statusCode: 500,
            message: "An error occurred while retrieving the subjects",
            data: null,
        };
    }
};

export const getSubjectById = async (id: number) => {
    try {
        const subject = await prisma.subject.findUnique({
            where: { id },
        });
        if (!subject) {
            return {
                statusCode: 404,
                message: "Subject not found",
                data: null,
            };
        }
        return {
            statusCode: 200,
            message: "Subject retrieved successfully",
            data: subject,
        };
    } catch (error) {
        return {
            statusCode: 500,
            message: "An error occurred while retrieving the subject",
            data: null,
        };
    }
};
