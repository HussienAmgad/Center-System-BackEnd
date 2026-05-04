import express, { type Request, type Response } from "express";
import {
  addAcademicYear,
  getAcademicYears,
  getAcademicYearById,
} from "../services/academicYearServices";
import requireBodyFields from "../middlewares/requireBodyFields";
import requireParams from "../middlewares/requireParams";
const router = express.Router();

router.post(
  "/add_academic_year",
  requireBodyFields(["name"]),
  async (req: Request, res: Response) => {
    try {
      const { name } = req.body;
      const response = await addAcademicYear({ name });
      res.status(response.statusCode).send({
        message: response.message,
        data: response.data,
      });
    } catch (error) {
      res.status(500).send(error);
    }
  },
);

router.get("/get_academic_years", async (req: Request, res: Response) => {
  try {
    const response = await getAcademicYears();
    res.status(response.statusCode).send({
      message: response.message,
      data: response.data,
    });
  } catch (error) {
    res.status(500).send(error);
  }
});

router.get(
  "/get_academic_year_by_id/:id",
  requireParams(["id"]),
  async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const response = await getAcademicYearById(Number(id));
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