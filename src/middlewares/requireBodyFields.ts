import { type Request, type Response, type NextFunction } from "express";

const requireBodyFields = (fields: string[] = []) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.body || typeof req.body !== "object") {
        return res.status(400).json({
          message: "Request body is required",
        });
      }

      for (const field of fields) {
        if (!req.body[field]) {
          return res.status(400).json({
            message: `${field} is required`,
          });
        }
      }

      next();
    } catch (err) {
      console.error("requireBodyFields Error:", err);
      return res.status(500).json({
        message: "Internal Server Error",
      });
    }
  };
};

export default requireBodyFields;