
import { prisma } from "../lib/prisma";

async function main() {
  // 1. مسح البيانات القديمة لتجنب تضارب الـ IDs أو الـ Unique Constraints
  await prisma.attendance.deleteMany({});
  await prisma.studentsOnGroups.deleteMany({});
  await prisma.transaction.deleteMany({});
  await prisma.lesson.deleteMany({});
  await prisma.group.deleteMany({});
  await prisma.wallet.deleteMany({});
  await prisma.student.deleteMany({});
  await prisma.teacher.deleteMany({});
  await prisma.subject.deleteMany({});
  await prisma.academicYear.deleteMany({});
  await prisma.user.deleteMany({});

  console.log('تم مسح البيانات القديمة بنجاح.');

  // 2. إضافة مستخدم تجريبي (User)
  const user = await prisma.user.create({
    data: {
      username: 'admin_demo',
      password: 'securepassword123',
      role: 'ADMIN',
    },
  });

  // 3. إضافة مادة دراسية (Subject)
  const subject = await prisma.subject.create({
    data: {
      name: 'فيزياء',
    },
  });

  // 4. إضافة مدرس (Teacher)
  const teacher = await prisma.teacher.create({
    data: {
      name: 'أحمد محمود',
      phoneNumber: '01012345678',
      subjectId: subject.id,
    },
  });

  // 5. إضافة سنة دراسية (Academic Year)
  const academicYear = await prisma.academicYear.create({
    data: {
      name: 'الصف الثاني الثانوي',
    },
  });

  // 6. إضافة مجموعة (Group)
  const group = await prisma.group.create({
    data: {
      name: 'مجموعة فيزياء - 2 ث',
      dayOfWeek: 'SATURDAY,MONDAY',
      time: '14:00-16:00',
      teacherId: teacher.id,
      academicYearId: academicYear.id,
    },
  });

  // 7. إضافة طالب (Student)
  const student = await prisma.student.create({
    data: {
      name: 'محمد خالد',
      barcode: 20261001,
      phoneNumber: '01122334455',
      parentPhoneNumber: '01223344556',
    },
  });

  // 8. إضافة محفظة (Wallet) للطالب
  const wallet = await prisma.wallet.create({
    data: {
      studentId: student.id,
      balance: 150,
    },
  });

  // 9. تسجيل الطالب في المجموعة
  await prisma.studentsOnGroups.create({
    data: {
      studentId: student.id,
      groupId: group.id,
    },
  });

  // 10. إضافة حصة (Lesson)
  const lesson = await prisma.lesson.create({
    data: {
      priceTeacher: 50,
      priceCenter: 15,
      groupId: group.id,
    },
  });

  // 11. تسجيل الحضور
  await prisma.attendance.create({
    data: {
      studentId: student.id,
      lessonId: lesson.id,
      status: true,
    },
  });

  // 12. إضافة معاملة مالية (Transaction)
  await prisma.transaction.create({
    data: {
      amountPayed: 50,
      priceTeacher: 50,
      priceCenter: 15,
      amountAddToWallet: 150,
      amountTakenFromWallet: 50,
      type: 'PAYMENT',
      walletId: wallet.id,
      lessonId: lesson.id,
    },
  });

  console.log('تم إضافة البيانات التجريبية (Demo Data) بنجاح! 🎉');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });