import { prisma } from "../../lib/prisma";

export const addGroup = async ({
    dayOfWeek, // مفرد
    time,
    teacherId,
    academicYearId,
}: {
    dayOfWeek: string;
    time: string;
    teacherId: string;
    academicYearId: string;
}) => {
    try {
        // 1. التحقق من صحة اليوم
        const validDays = ["السبت", "الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"];
        if (!validDays.includes(dayOfWeek)) {
            return {
                statusCode: 400,
                message: `اليوم "${dayOfWeek}" غير صالح. الأيام المقبولة هي: ${validDays.join(", ")}`,
                data: null,
            };
        }

        // 2. التحقق من صيغة الوقت (24-hour HH:MM)
        const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
        if (!time || !timeRegex.test(time)) {
            return {
                statusCode: 400,
                message: "صيغة الوقت غير صالحة. يرجى استخدام صيغة HH:MM (مثل 14:30)",
                data: null,
            };
        }

        // 3. البحث عن المعلم
        const teacher = await prisma.teacher.findUnique({
            where: { id: Number(teacherId) },
        });
        if (!teacher) {
            return {
                statusCode: 404,
                message: "المعلم غير موجود",
                data: null,
            };
        }

        // 4. البحث عن السنة الدراسية
        const academicYear = await prisma.academicYear.findUnique({
            where: { id: Number(academicYearId) },
        });
        if (!academicYear) {
            return {
                statusCode: 404,
                message: "السنة الدراسية غير موجودة",
                data: null,
            };
        }

        // 5. إنشاء المجموعة
        const group = await prisma.group.create({
            data: {
                name: `مجموعة ${teacher.name} - ${academicYear.name} - ${dayOfWeek} - ${time}`,
                dayOfWeek,
                time,
                teacherId: Number(teacherId),
                academicYearId: Number(academicYearId),
            },
        });

        if (!group) {
            return {
                statusCode: 500,
                message: "حدث خطأ أثناء إنشاء المجموعة",
                data: null,
            };
        }

        return {
            statusCode: 201,
            message: "تمت إضافة المجموعة بنجاح",
            data: group,
        };

    } catch (error) {
        console.error("Error adding group:", error);
        return {
            statusCode: 500,
            message: "حدث خطأ أثناء إضافة المجموعة",
            data: null,
        };
    }
};

export const getGroups = async () => {
    try {
        const groups = await prisma.group.findMany({
            include: {
                teacher: {
                    include: {
                        subject: true, // لجلب اسم المادة
                    }
                },
                academicYear: true, // لجلب اسم السنة الدراسية
                students: {
                    select: {
                        studentId: true // لمعرفة عدد الطلبة
                    }
                },
                lessons: {
                    include: {
                        attendance: {
                            select: {
                                status: true // لمعرفة الحاضرين (true) والغائبين (false)
                            }
                        }
                    },
                    orderBy: {
                        openTime: 'desc' // ترتيب الحصص من الأحدث للأقدم
                    }
                }
            }
        });

        const formattedGroups = groups.map(group => {
            let totalRevenue = 0;
            let totalTeacherProfit = 0;
            let totalCenterProfit = 0;

            // بناء سجل الحصص (Sessions Logs)
            const sessionLogs = group.lessons.map(lesson => {
                // حساب عدد الحاضرين والغائبين في الحصة
                const presentCount = lesson.attendance.filter(att => att.status === true).length;
                const absentCount = lesson.attendance.filter(att => att.status === false).length;

                // حساب الإيرادات والمكسب للحصة الواحدة بناءً على عدد الحاضرين
                const lessonTeacherProfit = lesson.priceTeacher * presentCount;
                const lessonCenterProfit = lesson.priceCenter * presentCount;
                const lessonRevenue = lessonTeacherProfit + lessonCenterProfit;

                // التجميع الإجمالي للمجموعة
                totalTeacherProfit += lessonTeacherProfit;
                totalCenterProfit += lessonCenterProfit;
                totalRevenue += lessonRevenue;

                return {
                    date: lesson.openTime,
                    presentCount,
                    absentCount,
                    netProfit: lessonCenterProfit, // صافي ربح السنتر من الحصة
                    closeTime: lesson.closeTime,
                    isClosed: lesson.closeTime !== null, // إذا كانت مغلقة أم لا
                    status: lesson.closeTime === null ? "مفتوحة" : "مغلقة"
                };
            });

            return {
                groupName: group.name,
                dayOfWeek: group.dayOfWeek,
                time: group.time,
                subjectName: group.teacher?.subject?.name || "غير محدد",
                teacherName: group.teacher?.name || "غير محدد", // تم إضافة اسم المدرس هنا
                academicYearName: group.academicYear?.name || "غير محدد",
                studentCount: group.students.length,
                sessionCount: group.lessons.length,
                totalRevenue, // إجمالي الإيرادات (مكسب المستر + مكسب السنتر)
                teacherProfit: totalTeacherProfit, // مكسب المستر الإجمالي
                centerProfit: totalCenterProfit, // مكسب السنتر الإجمالي (صافي الربح)
                netProfit: totalCenterProfit,
                sessionLogs,
            };
        });

        return {
            statusCode: 200,
            message: "تم جلب المجموعات بنجاح",
            data: formattedGroups,
        };

    } catch (error) {
        console.error("Error fetching groups:", error);
        return {
            statusCode: 500,
            message: "حدث خطأ أثناء جلب المجموعات",
            data: null,
        };
    }
};

export const getGroupById = async (id: number) => {
    try {
        const group = await prisma.group.findUnique({
            where: { id },
            include: {
                teacher: true,
                academicYear: true,
            },
        });
        if (!group) {
            return {
                statusCode: 404,
                message: "المجموعة غير موجودة",
                data: null,
            };
        }
        return {
            statusCode: 200,
            message: "تم جلب المجموعة بنجاح",
            data: group,
        };
    } catch (error) {
        console.error("Error fetching group:", error);
        return {
            statusCode: 500,
            message: "حدث خطأ أثناء جلب المجموعة",
            data: null,
        };
    }
};