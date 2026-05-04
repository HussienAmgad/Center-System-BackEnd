import { prisma } from "../../lib/prisma";

export const addAcademicYear = async ({ name }: { name: string }) => {
  try {
    const academicYear = await prisma.academicYear.create({
      data: {
        name,
      },
    });
    if (!academicYear) {
      return {
        statusCode: 400,
        message: "Failed to add academic year",
        data: null,
      };
    }
    return {
      statusCode: 201,
      message: "Academic year added successfully",
      data: academicYear,
    };
  } catch (error) {
    return {
      statusCode: 500,
      message: "An error occurred while adding the academic year",
      data: null,
    };
  }
};

export const getAcademicYears = async () => {
  try {
    const academicYears = await prisma.academicYear.findMany({
      include: {
        groups: {
          include: {
            _count: {
              select: {
                students: true, // لحساب عدد الطلاب في المجموعة
                lessons: true,  // لحساب عدد الحصص في المجموعة
              },
            },
          },
        },
      },
    });

    return {
      statusCode: 200,
      message: "Academic years retrieved successfully",
      data: academicYears,
    };
  } catch (error) {
    return {
      statusCode: 500,
      message: "An error occurred while retrieving academic years",
      data: null,
    };
  }
};

export const getAcademicYearById = async (id: number) => {
  try {
    const academicYear = await prisma.academicYear.findUnique({
      where: { id },
      include: {
        groups: true,
      },
    });
    if (!academicYear) {
      return {
        statusCode: 404,
        message: "Academic year not found",
        data: null,
      };
    }
    return {
      statusCode: 200,
      message: "Academic year retrieved successfully",
      data: academicYear,
    };
  } catch (error) {
    return {
      statusCode: 500,
      message: "An error occurred while retrieving the academic year",
      data: null,
    };
  }
};
