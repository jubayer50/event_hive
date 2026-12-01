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

const updateEventFromDB = async (
  payload: Partial<IEvent>,
  organizerId: number,
  eventId: number,
) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const eventResult = await client.query(
      `
      SELECT
      id,
      organizer_id
      FROM events
      WHERE id=$1
      FOR UPDATE
      `,
      [eventId],
    );

    if (eventResult.rowCount === 0) {
      throw new AppError(404, "Data not found!");
    }

    const event = eventResult.rows[0];

    // check organizer id
    if (Number(event.organizer_id) !== organizerId) {
      throw new AppError(403, "You are not allowed to update this event");
    }

    // sold ticked count
    const bookingResult = await client.query(
      `
        SELECT COALESCE(SUM(tickets_booked),0) AS sold_ticked
        FROM bookings
        WHERE event_id=$1
        AND status='confirmed'
      `,
      [eventId],
    );

    const soldTickets = Number(bookingResult.rows[0].sold_ticked);

    // update total seats check can not be less then sold tickets
    if (total_seats !== undefined) {
      if (total_seats < soldTickets) {
        throw new AppError(
          400,
          `Total seats cannot be less than sold tickets (${soldTickets})`,
        );
      }
    }

    // Update event
    const result = await client.query(
      `UPDATE events
       SET
         title = COALESCE($1, title),
         description = COALESCE($2, description),
         category = COALESCE($3, category),
         date = COALESCE($4, date),
         location = COALESCE($5, location),
         total_seats = COALESCE($6, total_seats),
         price = COALESCE($7, price),
         available_seats = COALESCE($8, available_seats),

         updated_at = NOW()
       WHERE id = $9
       RETURNING *`,
      [
        title ?? null,
        description ?? null,
        category ?? null,
        date ?? null,
        location ?? null,
        total_seats ?? null,
        price ?? null,
        total_seats !== undefined ? total_seats - soldTickets : null,
        eventId,
      ],
    );

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const deleteEventFromDB = async (eventId: number, organizerId: number) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    const eventResult = await client.query(
      `
      SELECT
      id,
      organizer_id
      FROM events
      WHERE id=$1
      FOR UPDATE
      `,
      [eventId],
    );

    // check found data or not
    if (eventResult.rowCount === 0) {
      throw new AppError(404, "Event not found!");
    }

    const event = eventResult.rows[0];
    // check organizer own event or not
    if (Number(event.organizer_id) !== Number(organizerId)) {
      throw new AppError(403, "You are not authorized to delete this event");
    }

    // check confirmed booking
    const eventBook = await client.query(
      `
      SELECT EXISTS(
        SELECT 1
        FROM bookings
        WHERE event_id=$1
        AND status = 'confirmed'
      ) AS has_confirmed_bookings
      `,
      [eventId],
    );

    // check booking confirmed
    if (eventBook.rows[0].has_confirmed_bookings) {
      throw new AppError(
        400,
        "Cannot delete event because confirmed bookings exist",
      );
    }

    // Delete event
    const result = await client.query(
      `
      DELETE FROM events
      WHERE id=$1
      `,
      [eventId],
    );

    // commit transition
    await client.query("COMMIT");

    return result;
  } catch (error: any) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const eventService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
  updateEventFromDB,
  deleteEventFromDB,
};
