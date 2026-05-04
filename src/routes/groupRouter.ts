import express, { type Request, type Response } from "express";
import {
  addGroup,
  getGroups,
  getGroupById,
} from "../services/groupServices";
import requireBodyFields from "../middlewares/requireBodyFields";
import requireParams from "../middlewares/requireParams";
const router = express.Router();

router.post(
  "/add_group",
  requireBodyFields(["dayOfWeek", "time", "teacherId", "academicYearId"]),
  async (req: Request, res: Response) => {
    try {
      const { dayOfWeek, time, teacherId, academicYearId } = req.body;
      const response = await addGroup({ dayOfWeek, time, teacherId, academicYearId });
      res.status(response.statusCode).send({
        message: response.message,
        data: response.data,
      });
    } catch (error) {
      res.status(500).send(error);
    }
  },
);

router.get("/get_groups", async (req: Request, res: Response) => {
  try {
    const response = await getGroups();
    res.status(response.statusCode).send({
      message: response.message,
      data: response.data,
    });
  } catch (error) {
    res.status(500).send(error);
  }
});

router.get(
  "/get_group/:id",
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

      const response = await getGroupById(id);
      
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
