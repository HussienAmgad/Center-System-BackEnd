import { prisma } from "../../lib/prisma";

export const addStudent = async ({
  name,
  barcode,
  phoneNumber,
  parentPhoneNumber,
}: {
  name: string;
  barcode: string;
  phoneNumber: string;
  parentPhoneNumber: string;
}) => {
  try {
    const student = await prisma.student.create({
      data: {
        name,
        barcode,
        phoneNumber,
        parentPhoneNumber,
        wallet: {
          create: {
            balance: 0,
          },
        },
      },
      include: {
        wallet: true,
      },
    });

    return {
      statusCode: 201,
      message: "تمت إضافة الطالب وإنشاء المحفظة بنجاح",
      data: student,
    };
  } catch (error) {
    console.error("Error adding student:", error);
    return {
      statusCode: 500,
      message: "حدث خطأ أثناء إضافة الطالب والمحفظة، تم التراجع عن العملية",
      data: null,
    };
  }
};
