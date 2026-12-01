import type { NextFunction, Request, Response } from "express";
import sendResponse from "../utils/sendResponse";
import pkg from "jsonwebtoken";

const { JsonWebTokenError, TokenExpiredError } = pkg;

const globalErrorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const statusCode = err.statusCode || 500;

  if (err instanceof TokenExpiredError) {
    return sendResponse(res, {
      statusCode: 401,
      success: false,
      message: "Token expired",
      error: err,
    });
  }

  if (err instanceof JsonWebTokenError) {
    sendResponse(res, {
      statusCode: 401,
      success: false,
      message: "Invalid token",
      error: err,
    });
  }

  sendResponse(res, {
    statusCode: statusCode,
    success: false,
    message: err.message,
    error: err,
  });
};

export default globalErrorHandler;
