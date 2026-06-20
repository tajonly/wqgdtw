import { Resend } from "resend";
import type { Booking } from "@/lib/types";
import {
  directionLabel,
  formatCurrencyCAD,
  formatPickupDateTime,
} from "@/lib/utils";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

interface SendBookingEmailsArgs {
  booking: Booking;
}

export async function sendBookingEmails({ booking }: SendBookingEmailsArgs) {
  if (!resend) {
    console.warn(
      "[email] RESEND_API_KEY not set; skipping confirmation emails.",
    );
    return;
  }

  const from =
    process.env.RESEND_FROM ?? "Windsor-DTW Rides <onboarding@resend.dev>";
  const operatorEmail = process.env.OPERATOR_EMAIL;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const adminLink = siteUrl
    ? `${siteUrl}/admin/bookings/${booking.id}`
    : `/admin/bookings/${booking.id}`;

  const customerSubject = `Booking received — ${directionLabel(booking.direction)} on ${formatPickupDateTime(booking.pickup_at)}`;
  const operatorSubject = `New booking: ${booking.customer_name} — ${directionLabel(booking.direction)}`;

  await Promise.allSettled([
    resend.emails.send({
      from,
      to: booking.customer_email,
      subject: customerSubject,
      html: customerEmailHtml({ booking }),
    }),
    operatorEmail
      ? resend.emails.send({
          from,
          to: operatorEmail,
          subject: operatorSubject,
          html: operatorEmailHtml({ booking, adminLink }),
          replyTo: booking.customer_email,
        })
      : Promise.resolve(),
  ]);
}

function escape(value: string | null | undefined): string {
  if (!value) return "";
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function detailRow(label: string, value: string) {
  return `
    <tr>
      <td style="padding:8px 0;color:#64748b;font-size:14px;width:160px;">${escape(label)}</td>
      <td style="padding:8px 0;color:#0f172a;font-size:14px;font-weight:500;">${value}</td>
    </tr>`;
}

function shellHtml(content: string): string {
  return `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:0;background:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0f172a;">
    <div style="max-width:560px;margin:0 auto;padding:32px 16px;">
      <div style="background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:32px;">
        ${content}
      </div>
      <p style="text-align:center;color:#94a3b8;font-size:12px;margin-top:24px;">
        Windsor-DTW Rides &middot; Reliable ground transfers between Windsor and Detroit Metropolitan Airport.
      </p>
    </div>
  </body>
</html>`;
}

function bookingDetails(booking: Booking) {
  return `
    <table style="width:100%;border-collapse:collapse;margin-top:16px;">
      ${detailRow("Reference", escape(booking.id.slice(0, 8).toUpperCase()))}
      ${detailRow("Direction", escape(directionLabel(booking.direction)))}
      ${detailRow("Pickup", escape(formatPickupDateTime(booking.pickup_at)))}
      ${detailRow("From", escape(booking.pickup_address))}
      ${detailRow("To", escape(booking.dropoff_address))}
      ${detailRow("Passengers", String(booking.passengers))}
      ${detailRow("Bags", String(booking.bags))}
      ${booking.flight_number ? detailRow("Flight", escape(booking.flight_number)) : ""}
      ${booking.notes ? detailRow("Notes", escape(booking.notes)) : ""}
      ${detailRow("Quoted fare", formatCurrencyCAD(booking.quoted_price_cad))}
    </table>`;
}

function customerEmailHtml({ booking }: { booking: Booking }) {
  const content = `
    <h1 style="margin:0 0 8px;font-size:22px;font-weight:600;">Thanks, ${escape(booking.customer_name.split(" ")[0])}! We have your ride request.</h1>
    <p style="margin:0 0 16px;color:#475569;font-size:15px;line-height:1.5;">
      Your booking is <strong>pending confirmation</strong>. Our dispatcher will reach out shortly to confirm your driver and pickup details.
    </p>
    ${bookingDetails(booking)}
    <p style="margin:24px 0 0;color:#475569;font-size:14px;line-height:1.5;">
      Need to change something? Just reply to this email — we'll take care of it.
    </p>`;
  return shellHtml(content);
}

function operatorEmailHtml({
  booking,
  adminLink,
}: {
  booking: Booking;
  adminLink: string;
}) {
  const content = `
    <h1 style="margin:0 0 8px;font-size:20px;font-weight:600;">New booking from ${escape(booking.customer_name)}</h1>
    <p style="margin:0 0 16px;color:#475569;font-size:14px;line-height:1.5;">
      <strong>${escape(directionLabel(booking.direction))}</strong> &middot; ${escape(formatPickupDateTime(booking.pickup_at))}<br/>
      ${escape(booking.customer_email)} &middot; ${escape(booking.customer_phone)}
    </p>
    ${bookingDetails(booking)}
    <div style="margin-top:24px;">
      <a href="${escape(adminLink)}" style="display:inline-block;background:#0f172a;color:#fff;text-decoration:none;padding:10px 18px;border-radius:8px;font-size:14px;font-weight:500;">
        Open in admin dashboard
      </a>
    </div>`;
  return shellHtml(content);
}
