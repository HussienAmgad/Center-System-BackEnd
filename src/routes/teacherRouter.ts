import express, { type Request, type Response } from "express";
import {
  addTeacher,
  getTeacher,
  getTeacherById,
} from "../services/teacherServices";
import requireBodyFields from "../middlewares/requireBodyFields";
import requireParams from "../middlewares/requireParams";
const router = express.Router();

router.post("/add_teacher", requireBodyFields(["name", "phoneNumber", "subjectId"]), async (req: Request, res: Response) => {
  try {
    const { name, phoneNumber, subjectId } = req.body;
    const response = await addTeacher({ name, phoneNumber, subjectId });
    res.status(response.statusCode).send({
      message: response.message,
      data: response.data,
    });
  } catch (error) {
    res.status(500).send(error);
  }
});

router.get("/get_teachers", async (req: Request, res: Response) => {
  try {
    const response = await getTeacher();
    res.status(response.statusCode).send({
      message: response.message,
      data: response.data,
    });
  } catch (error) {
    res.status(500).send(error);
  }
});

router.get("/get_teacher/:id", requireParams(["id"]), async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (typeof id !== "string") {
      return res.status(400).send({ message: "Invalid ID provided" });
    }

    const response = await getTeacherById(parseInt(id));
    res.status(response.statusCode).send({
      message: response.message,
      data: response.data,
    });
  } catch (error) {
    res.status(500).send(error);
  }
});

export default router;