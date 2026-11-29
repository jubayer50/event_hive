import type { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse";
import { bookingService } from "./booking.service";

const getAllEventBook = async (req: Request, res: Response) => {
  try {
    const result = await bookingService.getEventBookFromDB(req.user.id);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Bookings retrieved successfully",
      data: result,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: error.statusCode,
      success: false,
      message: error.message,
      error: error,
    });
  }
};

const eventBook = async (req: Request, res: Response) => {
  try {
    const result = await bookingService.eventBookIntoDB(req.body, req.user.id);

    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Tickets booked successfully",
      data: result,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: error.statusCode || 500,
      success: false,
      message: error.message,
      error: error,
    });
  }
};

const cancelBook = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const result = await bookingService.cancelEventBookFromDB(
      Number(id),
      req.user.id,
    );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Booking cancelled successfully",
      data: result,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: error.statusCode || 500,
      success: false,
      message: error.message,
      error: error,
    });
  }
};

export const bookingController = {
  getAllEventBook,
  eventBook,
  cancelBook,
};
