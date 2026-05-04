import "dotenv/config";
import express, { type Request, type Response } from "express";
import cors from "cors";
// import bcrypt from "bcrypt";
// import { prisma } from "./lib/prisma";
// import { Prisma } from "./generated/prisma/client";
import teacherRouter from "./src/routes/teacherRouter";
import subjectRouter from "./src/routes/subjectRouter";
import groupRouter from "./src/routes/groupRouter";
import academicYearRouter from "./src/routes/academicYearRouter";
// import { handlePrismaError } from "./src/functions/prismaErrors";

const app = express();
app.use(express.json());

app.use(cors({
  origin: 'http://localhost:3000', // السماح للفرونت إند فقط
  credentials: true,
}));

app.use("/teacher", teacherRouter);
app.use("/group", groupRouter);
app.use("/subject", subjectRouter);
app.use("/academicyear", academicYearRouter);


const PORT = 5000;
app.listen(PORT, () =>
  console.log(`🚀 السيستم شغال TypeScript على http://localhost:${PORT}`),
);
