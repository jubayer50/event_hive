import type { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse";
import { eventService } from "./event.service";

const createEvent = async (req: Request, res: Response) => {
  try {
    const result = await eventService.createEventIntoDB(req.body, req.user.id);

    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Event created successfully!",
      data: result,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: error.statusCode,
      success: false,
      message: error.message,
    });
  }
};

const getAllEvents = async (req: Request, res: Response) => {
  try {
    const { search } = req.query;

    const result = await eventService.getAllEventsFromDB(search as string);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "All events retrieved successfully!",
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

const getSingleEvent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const eventId = Number(id);

    const result = await eventService.getSingleEventFromDB(eventId);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event retrieved successfully!",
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

const updateEvent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await eventService.updateEventFromDB(
      req.body,
      req.user.id,
      Number(id),
    );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event updated successfully",
      data: result,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: error.statusCode ? error.statusCode : 500,
      success: false,
      message: error.message,
      error: error,
    });
  }
};

const deleteEvent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const eventId = Number(id);

    const result = await eventService.deleteEventFromDB(eventId, req.user.id);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event deleted successfully",
      data: null,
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

export const eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
