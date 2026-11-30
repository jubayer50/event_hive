import { pool } from "../../db";
import AppError from "../../utils/AppError";
import type { IBooked } from "./booking.interface";

const getEventBookFromDB = async (attendee_id: number) => {
  const result = await pool.query(
    `
    SELECT bookings.*,
    JSON_BUILD_OBJECT(
      'id', events.id,
      'title', events.title,
      'date', events.date,
      'location', events.location
    ) AS events
    FROM bookings
    JOIN events
    ON bookings.event_id = events.id
    WHERE bookings.attendee_id=$1

    ORDER BY bookings.created_at DESC 
    `,
    [attendee_id],
  );

  if (result.rowCount === 0) {
    throw new AppError(404, "Data not found!");
  }

  return result.rows;
};

const eventBookIntoDB = async (payload: IBooked, attendee_id: number) => {
  const { event_id, tickets_booked } = payload;

  // database transition and row lock

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // get the event details form database
    const eventResult = await client.query(
      `
      SELECT 
      id,
      organizer_id,
      price,
      available_seats,
      (date<= NOW()) AS has_passed
      FROM events
      WHERE id=$1
      FOR UPDATE
      `,
      [event_id],
    );

    // check this event exist in database or not
    if (eventResult.rowCount === 0) {
      throw new AppError(404, "Data not found!");
    }

    const event = eventResult.rows[0];

    // check this organizer event their own event or not
    if (Number(event.organizer_id) === Number(attendee_id)) {
      throw new AppError(403, "organizer cannot book own event");
    }

    // check event date has start and passed or not
    if (event.has_passed) {
      throw new AppError(400, "This event already started or passed");
    }

    // check available_seats
    if (Number(event.available_seats) < tickets_booked) {
      throw new AppError(400, "All seats are sold out or insufficient seats");
    }

    // event available seats update
    const eventAvailableSeatsUpdated = await client.query(
      `
      UPDATE events
      SET 
      available_seats = available_seats-$1
      WHERE id=$2
      AND available_seats >= $1
      RETURNING available_seats
    `,
      [tickets_booked, event_id],
    );

    // if seats updated fail
    if (eventAvailableSeatsUpdated.rowCount === 0) {
      throw new AppError(400, "Insufficient seats");
    }

    // insert booking details into database
    const bookingResult = await client.query(
      `
      INSERT INTO bookings(
        event_id,
        attendee_id,
        tickets_booked,
        total_price,
        status
      )
      SELECT 
      id,
      $2,
      $3::INT,
      price * $3::INT,
      'confirmed'
      FROM events
      WHERE id=$1
      RETURNING *
      `,
      [event_id, attendee_id, tickets_booked],
    );

    await client.query("COMMIT");

    return bookingResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const cancelEventBookFromDB = async (
  event_book_id: number,
  attendee_id: number,
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const eventBookResult = await client.query(
      `
      SELECT 
      id,
      event_id,
      attendee_id,
      tickets_booked,
      status
      FROM  bookings
      WHERE  id=$1
      FOR UPDATE
      `,
      [event_book_id],
    );

    // check booking data is exists or not
    if (eventBookResult.rowCount === 0) {
      throw new AppError(404, "Booking data not found!");
    }

    const booking = eventBookResult.rows[0];

    // check this book data owner
    if (Number(booking.attendee_id) !== Number(attendee_id)) {
      throw new AppError(403, "Your are not allowed to cancel this booking!");
    }

    // check booking cancel or not
    if (booking.status === "cancelled") {
      throw new AppError(409, "Booking already is cancelled!");
    }

    // find event and lock row
    const eventResult = await client.query(
      `
      SELECT 
      id,
      date,
      (date <= NOW()) AS has_passed
      FROM events
      WHERE id=$1
      `,
      [booking.event_id],
    );

    // check event is exist or not
    if (eventResult.rowCount === 0) {
      throw new AppError(404, "Event not found!");
    }

    const event = eventResult.rows[0];

    // check event date
    if (event.has_passed) {
      throw new AppError(
        400,
        "Cannot cancel booking after the event has started!",
      );
    }

    // update booking
    const updateBooking = await client.query(
      `
      UPDATE bookings
      SET 
      status = 'cancelled',
      updated_at = NOW()
      WHERE id=$1
      RETURNING *
      `,
      [event_book_id],
    );

    // restore available seats
    await client.query(
      `
      UPDATE events
      SET available_seats = available_seats + $1
      WHERE id=$2
      `,
      [booking.tickets_booked, booking.event_id],
    );

    await client.query("COMMIT");

    return updateBooking.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const bookingService = {
  getEventBookFromDB,
  eventBookIntoDB,
  cancelEventBookFromDB,
};
