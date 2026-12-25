import nodemailer from "nodemailer";
import {
  MAIL_FROM,
  MAIL_HOST,
  MAIL_PASS,
  MAIL_PORT,
  MAIL_SERVICE,
  MAIL_USER,
} from "../config/config.js";
import ApiError from "./apiError.js";

export const isMailConfigured = () => Boolean(MAIL_USER && MAIL_PASS);

const createTransporter = () => {
  if (!isMailConfigured()) {
    throw new ApiError(
      503,
      "Email service is not configured. Set MAIL_USER and MAIL_PASS in .env."
    );
  }

  if (MAIL_HOST) {
    return nodemailer.createTransport({
      host: MAIL_HOST,
      port: MAIL_PORT,
      secure: MAIL_PORT === 465,
      auth: {
        user: MAIL_USER,
        pass: MAIL_PASS,
      },
    });
  }

  return nodemailer.createTransport({
    service: MAIL_SERVICE,
    auth: {
      user: MAIL_USER,
      pass: MAIL_PASS,
    },
  });
};

export const sendMail = async ({ to, subject, html, text }) => {
  const transporter = createTransporter();

  return transporter.sendMail({
    from: MAIL_FROM || MAIL_USER,
    to,
    subject,
    text,
    html,
  });
};

export const sendTeamInviteEmail = async ({
  to,
  role = "EMPLOYEE",
  organizationName,
  teamName,
  inviterName,
  inviteUrl,
  expiresAt,
}) => {
  const expiryText = new Date(expiresAt).toUTCString();
  const isDealer = role === "DEALER";
  const subject = isDealer
    ? `You're invited to join ${organizationName} as a Dealer on Solar CRM`
    : `You're invited to join ${organizationName} (${teamName}) on Solar CRM`;

  const inviteDescriptionText = isDealer
    ? `${inviterName} has invited you to join ${organizationName} as a Dealer on Solar CRM.`
    : `${inviterName} has invited you to join the ${teamName} team at ${organizationName} on Solar CRM.`;

  const inviteDescriptionHtml = isDealer
    ? `<strong>${inviterName}</strong> has invited you to join <strong>${organizationName}</strong> as a <strong>Dealer</strong>.`
    : `<strong>${inviterName}</strong> has invited you to join the <strong>${teamName}</strong> team at <strong>${organizationName}</strong>.`;

  const heading = isDealer
    ? "Solar CRM Dealer Invitation"
    : "Solar CRM Team Invitation";

  const text = [
    `Hello,`,
    ``,
    inviteDescriptionText,
    ``,
    `Accept your invitation using the link below (valid until ${expiryText}):`,
    inviteUrl,
    ``,
    `If you did not expect this invitation, you can safely ignore this email.`,
  ].join("\n");

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #1e293b;">
      <h2 style="color: #d97706;">${heading}</h2>
      <p>Hello,</p>
      <p>${inviteDescriptionHtml}</p>
      <p style="margin: 24px 0;">
        <a
          href="${inviteUrl}"
          style="background-color: #d97706; color: #ffffff; padding: 12px 20px; text-decoration: none; border-radius: 6px; font-weight: bold;"
        >
          Accept Invitation
        </a>
      </p>
      <p style="font-size: 13px; color: #475569;">
        Or copy and paste this link in your browser:<br />
        <a href="${inviteUrl}">${inviteUrl}</a>
      </p>
      <p style="font-size: 12px; color: #64748b;">
        This invitation expires on ${expiryText}.
      </p>
    </div>
  `;

  return sendMail({ to, subject, text, html });
};
