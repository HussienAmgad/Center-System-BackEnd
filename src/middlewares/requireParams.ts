import { type Request, type Response, type NextFunction } from "express";

const requireParams = (params: string[] = []) => {
  return (req: Request, res: Response, next: NextFunction) => {
    for (const param of params) {
      if (!req.params[param]) {
        return res.status(400).json({
          message: `${param} is required`,
        });
      }
    }
    next();
  };
};

export default requireParams;