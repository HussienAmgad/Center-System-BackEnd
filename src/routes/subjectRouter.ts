import express, { type Request, type Response } from "express";
import {
  addSubject,
  getSubjects,
  getSubjectById,
} from "../services/subjectServices";
import requireBodyFields from "../middlewares/requireBodyFields";
import requireParams from "../middlewares/requireParams";
const router = express.Router();

router.post(
  "/add_subject",
  requireBodyFields(["name"]),
  async (req: Request, res: Response) => {
    try {
      const { name } = req.body;
      const response = await addSubject({ name });
      res.status(response.statusCode).send({
        message: response.message,
        data: response.data,
      });
    } catch (error) {
      res.status(500).send(error);
    }
  },
);

router.get("/get_subjects", async (req: Request, res: Response) => {
  try {
    const response = await getSubjects();
    res.status(response.statusCode).send({
      message: response.message,
      data: response.data,
    });
  } catch (error) {
    res.status(500).send(error);
  }
});

router.get(
  "/get_subject/:id",
  requireParams(["id"]),
  async (req: Request, res: Response) => {
    try {
      const idParam = req.params.id;

      if (typeof idParam !== "string") {
        return res.status(400).send({ message: "Invalid ID provided" });
      }

      const id = parseInt(idParam, 10);

      if (isNaN(id) || !Number.isInteger(id)) {
        return res.status(400).send({ message: "ID must be a valid integer" });
      }

      const response = await getSubjectById(id);
      
      res.status(response.statusCode).send({
        message: response.message,
        data: response.data,
      });
    } catch (error) {
      res.status(500).send(error);
    }
  },
);

export default router;
