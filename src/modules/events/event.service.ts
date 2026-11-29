import { pool } from "../../db";
import AppError from "../../utils/AppError";
import type { IEvent } from "./event.interface";

const createEventIntoDB = async (payload: IEvent, organizer_id: number) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  const result = await pool.query(
    `
    INSERT INTO events(
    title,
    description,
    category,
    date,
    location, 
    total_seats, 
    available_seats, 
    price, 
    organizer_id
    ) VALUES
    ($1, $2, $3, $4, $5, $6, $6, $7, $8) RETURNING *
    `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizer_id,
    ],
  );

  return result.rows[0];
};

const getAllEventsFromDB = async (search: string) => {
  let sqlQuery = `SELECT * FROM events ORDER BY created_at DESC`;
  let params: string[] = [];

  if (search) {
    sqlQuery = `SELECT * FROM events WHERE title ILIKE $1 OR description ILIKE $1`;
    params.push(`%${search}%`);
  }

  const result = await pool.query(sqlQuery, params);

  return result.rows;
};

const getSingleEventFromDB = async (eventId: number) => {
  if (!Number.isInteger(eventId) || eventId <= 0) {
    throw new AppError(400, "Event Id Invalid!");
  }

  const result = await pool.query(
    `
    SELECT events.*,
    JSON_BUILD_OBJECT(
      'id',users.id,
      'name', users.name,
      'email',users.email,
      'role',users.role
    ) AS organizer
    FROM events
    JOIN users
    ON events.organizer_id = users.id
    WHERE events.id=$1
    `,
    [eventId],
  );

  if (result.rowCount === 0) {
    throw new AppError(404, "Data not found!");
  }

  return result.rows[0];
};

const deleteEventFromDB = async (eventId: number) => {
  const result = await pool.query(
    `
    DELETE FROM events WHERE id=$1
    `,
    [eventId],
  );

  return result;
};

export const eventService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
  deleteEventFromDB,
};
