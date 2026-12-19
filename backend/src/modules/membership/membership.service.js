import crypto from "crypto";
import mongoose from "mongoose";
import { CLIENT_URL } from "../../config/config.js";
import ApiError from "../../helpers/apiError.js";
import { sendTeamInviteEmail } from "../../helpers/mail.helper.js";
import { hashToken } from "../../helpers/token.helper.js";
import User from "../auth/auth.model.js";
import Organization from "../organization/organization.models.js";
import Team from "../team/team.models.js";
import Invitation from "./invitation.model.js";
import OrganizationMembership from "./membership.models.js";

const INVITATION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const VALID_INVITE_STATUSES = ["PENDING", "ACCEPTED", "EXPIRED", "REVOKED"];
const VALID_MEMBER_ROLES = ["ADMIN", "EMPLOYEE", "DEALER"];
const VALID_MEMBER_STATUSES = ["INVITED", "ACTIVE", "INACTIVE"];

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const isValidObjectId = (value) =>
  Boolean(value) &&
  mongoose.Types.ObjectId.isValid(value) &&
  (typeof value !== "string" || /^[0-9a-fA-F]{24}$/.test(value));

const assertValidObjectId = (value, label) => {
  if (!isValidObjectId(value)) {
    throw new ApiError(400, `Valid ${label} is required`);
  }
};

const normalizeEmail = (email) =>
  typeof email === "string" ? email.trim().toLowerCase() : "";

const sanitizeInvitation = (doc) => {
  if (!doc) return doc;
  const plain = typeof doc.toObject === "function" ? doc.toObject() : { ...doc };
  delete plain.tokenHash;
  return plain;
};

const ensureOrgMemberAccess = async (
  organizationId,
  actorUserId,
  { requireAdmin = false } = {}
) => {
  assertValidObjectId(organizationId, "organization ID");

  if (!actorUserId) {
    throw new ApiError(401, "Authentication is required");
  }
  assertValidObjectId(actorUserId, "user ID");

  const [organization, membership] = await Promise.all([
    Organization.findById(organizationId),
    OrganizationMembership.findOne({ organizationId, userId: actorUserId }),
  ]);

  if (!organization) {
    throw new ApiError(404, "Organization not found");
  }

  if (!membership) {
    throw new ApiError(403, "You are not a member of this organization");
  }

  if (membership.status !== "ACTIVE") {
    throw new ApiError(403, "Your organization membership is not active");
  }

  if (requireAdmin && membership.role !== "ADMIN") {
    throw new ApiError(403, "Only organization admins can perform this action");
  }

  return { organization, membership };
};

const ensureOrgAdminAccess = (organizationId, actorUserId) =>
  ensureOrgMemberAccess(organizationId, actorUserId, { requireAdmin: true });

export const inviteTeamMember = async (
  organizationId,
  payload = {},
  actorUserId
) => {
  const { organization } = await ensureOrgAdminAccess(
    organizationId,
    actorUserId
  );

  const email = normalizeEmail(payload.email);
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    throw new ApiError(400, "A valid email address is required");
  }

  const role =
    payload.role !== undefined
      ? String(payload.role).trim().toUpperCase()
      : "EMPLOYEE";
  if (role !== "EMPLOYEE") {
    throw new ApiError(400, "Invitation role must be EMPLOYEE");
  }

  assertValidObjectId(payload.teamId, "team ID");
  const team = await Team.findOne({
    _id: payload.teamId,
    organizationId: organization._id,
  });
  if (!team) {
    throw new ApiError(404, "Team not found in this organization");
  }
  if (!team.isActive) {
    throw new ApiError(400, "Cannot invite a member to an inactive team");
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    const existingMembership = await OrganizationMembership.findOne({
      organizationId: organization._id,
      userId: existingUser._id,
    });
    if (existingMembership?.status === "ACTIVE") {
      throw new ApiError(
        409,
        "User is already an active member of this organization"
      );
    }
  }

  // Revoke previous pending invites for this email in the same organization
  await Invitation.updateMany(
    {
      organizationId: organization._id,
      email,
      status: "PENDING",
    },
    { $set: { status: "REVOKED" } }
  );

  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + INVITATION_TTL_MS);

  const invitation = await Invitation.create({
    organizationId: organization._id,
    email,
    role,
    teamId: team._id,
    invitedBy: actorUserId,
    tokenHash,
    status: "PENDING",
    expiresAt,
  });

  const inviter = await User.findById(actorUserId).select("name");
  const inviteUrl = `${CLIENT_URL.replace(/\/+$/, "")}/accept-invite?token=${rawToken}`;

  try {
    await sendTeamInviteEmail({
      to: email,
      organizationName: organization.name,
      teamName: team.name,
      inviterName: inviter?.name || "Organization Admin",
      inviteUrl,
      expiresAt,
    });
  } catch (error) {
    await Invitation.findByIdAndDelete(invitation._id);
    throw error;
  }

  return sanitizeInvitation(invitation);
};

export const getOrganizationInvitations = async (
  organizationId,
  query = {},
  actorUserId
) => {
  const { organization } = await ensureOrgAdminAccess(
    organizationId,
    actorUserId
  );

  const filter = { organizationId: organization._id };

  if (query.status) {
    const normalizedStatus = String(query.status).trim().toUpperCase();
    if (!VALID_INVITE_STATUSES.includes(normalizedStatus)) {
      throw new ApiError(400, "Invalid invitation status filter");
    }
    filter.status = normalizedStatus;
  }

  if (query.teamId) {
    assertValidObjectId(query.teamId, "team ID");
    filter.teamId = query.teamId;
  }

  const invitations = await Invitation.find(filter)
    .populate("teamId", "name code")
    .populate("invitedBy", "name email")
    .sort({ createdAt: -1 });

  return invitations.map(sanitizeInvitation);
};

export const revokeInvitation = async (
  organizationId,
  invitationId,
  actorUserId
) => {
  const { organization } = await ensureOrgAdminAccess(
    organizationId,
    actorUserId
  );
  assertValidObjectId(invitationId, "invitation ID");

  const invitation = await Invitation.findOne({
    _id: invitationId,
    organizationId: organization._id,
  });
  if (!invitation) {
    throw new ApiError(404, "Invitation not found");
  }

  if (invitation.status !== "PENDING") {
    throw new ApiError(
      400,
      `Only pending invitations can be revoked (current status: ${invitation.status})`
    );
  }

  invitation.status = "REVOKED";
  await invitation.save();

  return sanitizeInvitation(invitation);
};

export const acceptInvitation = async (payload = {}, actorUserId = null) => {
  const rawToken =
    typeof payload.token === "string" ? payload.token.trim() : "";
  if (!rawToken) {
    throw new ApiError(400, "Invitation token is required");
  }

  const tokenHash = hashToken(rawToken);
  const invitation = await Invitation.findOne({ tokenHash });

  if (!invitation) {
    throw new ApiError(404, "Invalid invitation token");
  }

  if (invitation.status !== "PENDING") {
    throw new ApiError(
      400,
      `Invitation is no longer valid (status: ${invitation.status})`
    );
  }

  if (invitation.expiresAt <= new Date()) {
    invitation.status = "EXPIRED";
    await invitation.save();
    throw new ApiError(400, "Invitation has expired");
  }

  const [organization, team] = await Promise.all([
    Organization.findById(invitation.organizationId),
    Team.findOne({
      _id: invitation.teamId,
      organizationId: invitation.organizationId,
    }),
  ]);

  if (!organization || organization.status !== "ACTIVE") {
    throw new ApiError(404, "Organization is unavailable");
  }

  if (!team || !team.isActive) {
    throw new ApiError(400, "Target team is no longer active");
  }

  let user = await User.findOne({ email: invitation.email });

  if (!user) {
    const name = typeof payload.name === "string" ? payload.name.trim() : "";
    const password =
      typeof payload.password === "string" ? payload.password : "";

    if (!name || password.length < 6) {
      throw new ApiError(
        400,
        "Name and password (min 6 characters) are required to create your account"
      );
    }

    user = await User.create({
      name,
      email: invitation.email,
      password,
      ...(typeof payload.phone === "string" && payload.phone.trim()
        ? { phone: payload.phone.trim() }
        : {}),
      role: "employee",
      isActive: true,
      isVerified: true,
    });
  } else {
    if (!user.isActive) {
      throw new ApiError(403, "Your account is deactivated");
    }
    if (actorUserId && String(actorUserId) !== user._id.toString()) {
      throw new ApiError(
        403,
        "Invitation email does not match the authenticated user"
      );
    }
  }

  let membership = await OrganizationMembership.findOne({
    organizationId: organization._id,
    userId: user._id,
  });

  if (membership?.status === "ACTIVE") {
    throw new ApiError(
      409,
      "User is already an active member of this organization"
    );
  }

  if (membership) {
    membership.role = invitation.role;
    membership.teamId = team._id;
    membership.status = "ACTIVE";
    await membership.save();
  } else {
    membership = await OrganizationMembership.create({
      organizationId: organization._id,
      userId: user._id,
      role: invitation.role,
      teamId: team._id,
      status: "ACTIVE",
    });
  }

  invitation.status = "ACCEPTED";
  invitation.acceptedAt = new Date();
  invitation.acceptedBy = user._id;
  await invitation.save();

  return {
    invitation: sanitizeInvitation(invitation),
    membership,
    user,
  };
};

export const listOrganizationMembers = async (
  organizationId,
  query = {},
  actorUserId
) => {
  const { organization } = await ensureOrgMemberAccess(
    organizationId,
    actorUserId
  );

  const filter = { organizationId: organization._id };

  if (query.role !== undefined && query.role !== "") {
    const normalizedRole = String(query.role).trim().toUpperCase();
    if (!VALID_MEMBER_ROLES.includes(normalizedRole)) {
      throw new ApiError(
        400,
        `Invalid role filter. Must be one of: ${VALID_MEMBER_ROLES.join(", ")}`
      );
    }
    filter.role = normalizedRole;
  }

  if (query.status !== undefined && query.status !== "") {
    const normalizedStatus = String(query.status).trim().toUpperCase();
    if (!VALID_MEMBER_STATUSES.includes(normalizedStatus)) {
      throw new ApiError(
        400,
        `Invalid status filter. Must be one of: ${VALID_MEMBER_STATUSES.join(", ")}`
      );
    }
    filter.status = normalizedStatus;
  }

  if (query.teamId !== undefined && query.teamId !== "") {
    if (query.teamId === "null" || query.teamId === null) {
      filter.teamId = null;
    } else {
      assertValidObjectId(query.teamId, "team ID");
      filter.teamId = query.teamId;
    }
  }

  if (typeof query.search === "string" && query.search.trim()) {
    const regex = new RegExp(escapeRegex(query.search.trim()), "i");
    const matchingUsers = await User.find({
      $or: [{ name: regex }, { email: regex }, { phone: regex }],
    }).select("_id");

    const userIds = matchingUsers.map((u) => u._id);
    filter.$or = [
      { employeeCode: regex },
      { dealerCode: regex },
      ...(userIds.length > 0 ? [{ userId: { $in: userIds } }] : []),
    ];
  }

  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 20));
  const skip = (page - 1) * limit;

  const [members, total] = await Promise.all([
    OrganizationMembership.find(filter)
      .populate("userId", "name email phone role isActive isVerified")
      .populate("teamId", "name code isActive")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    OrganizationMembership.countDocuments(filter),
  ]);

  return {
    members,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
};

export const getMembershipById = async (
  organizationId,
  membershipId,
  actorUserId
) => {
  const { organization } = await ensureOrgMemberAccess(
    organizationId,
    actorUserId
  );
  assertValidObjectId(membershipId, "membership ID");

  const membership = await OrganizationMembership.findOne({
    _id: membershipId,
    organizationId: organization._id,
  })
    .populate("userId", "name email phone role isActive isVerified")
    .populate("teamId", "name code isActive")
    .populate("organizationId", "name slug status");

  if (!membership) {
    throw new ApiError(404, "Membership record not found");
  }

  return membership;
};

const populateMembership = (membershipDoc) =>
  membershipDoc.populate([
    { path: "userId", select: "name email phone role isActive isVerified" },
    { path: "teamId", select: "name code isActive" },
    { path: "organizationId", select: "name slug status" },
  ]);

const findOrgMembershipOrThrow = async (organizationId, membershipId) => {
  assertValidObjectId(membershipId, "membership ID");

  const membership = await OrganizationMembership.findOne({
    _id: membershipId,
    organizationId,
  });

  if (!membership) {
    throw new ApiError(404, "Membership record not found");
  }

  return membership;
};

export const updateMembershipProfile = async (
  organizationId,
  membershipId,
  payload = {},
  actorUserId
) => {
  const { organization } = await ensureOrgAdminAccess(
    organizationId,
    actorUserId
  );
  const membership = await findOrgMembershipOrThrow(
    organization._id,
    membershipId
  );

  let updated = false;

  if (payload.employeeCode !== undefined) {
    if (
      payload.employeeCode !== null &&
      typeof payload.employeeCode !== "string"
    ) {
      throw new ApiError(400, "employeeCode must be a string or null");
    }
    membership.employeeCode =
      payload.employeeCode === null ? undefined : payload.employeeCode.trim();
    updated = true;
  }

  if (payload.dealerCode !== undefined) {
    if (payload.dealerCode !== null && typeof payload.dealerCode !== "string") {
      throw new ApiError(400, "dealerCode must be a string or null");
    }
    membership.dealerCode =
      payload.dealerCode === null ? undefined : payload.dealerCode.trim();
    updated = true;
  }

  if (payload.permissions !== undefined) {
    if (
      !Array.isArray(payload.permissions) ||
      payload.permissions.some((item) => typeof item !== "string" || !item.trim())
    ) {
      throw new ApiError(
        400,
        "permissions must be an array of non-empty strings"
      );
    }
    membership.permissions = [
      ...new Set(payload.permissions.map((item) => item.trim())),
    ];
    updated = true;
  }

  if (!updated) {
    throw new ApiError(
      400,
      "No allowed profile fields provided (allowed: employeeCode, dealerCode, permissions)"
    );
  }

  await membership.save();
  return populateMembership(membership);
};

export const changeMembershipRole = async (
  organizationId,
  membershipId,
  payload = {},
  actorUserId
) => {
  const { organization } = await ensureOrgAdminAccess(
    organizationId,
    actorUserId
  );
  const membership = await findOrgMembershipOrThrow(
    organization._id,
    membershipId
  );

  const nextRole =
    typeof payload.role === "string" ? payload.role.trim().toUpperCase() : "";
  if (!VALID_MEMBER_ROLES.includes(nextRole)) {
    throw new ApiError(
      400,
      `Invalid role. Must be one of: ${VALID_MEMBER_ROLES.join(", ")}`
    );
  }

  const isOwner = String(organization.ownerUserId) === String(actorUserId);
  const isTargetOwner =
    String(organization.ownerUserId) === String(membership.userId);
  const isSelf = String(membership.userId) === String(actorUserId);

  if (isSelf) {
    throw new ApiError(403, "You cannot change your own organization role");
  }

  if (isTargetOwner) {
    throw new ApiError(403, "Cannot change the organization owner's role");
  }

  if (membership.role === nextRole) {
    return populateMembership(membership);
  }

  if ((nextRole === "ADMIN" || membership.role === "ADMIN") && !isOwner) {
    throw new ApiError(
      403,
      "Only the organization owner can promote or demote admins"
    );
  }

  if (membership.role === "ADMIN" && membership.status === "ACTIVE") {
    const activeAdminCount = await OrganizationMembership.countDocuments({
      organizationId: organization._id,
      role: "ADMIN",
      status: "ACTIVE",
    });
    if (activeAdminCount <= 1) {
      throw new ApiError(
        400,
        "Cannot demote the last active admin of this organization"
      );
    }
  }

  membership.role = nextRole;
  if (nextRole === "DEALER") {
    membership.teamId = null;
  }

  await membership.save();
  return populateMembership(membership);
};

export const assignMembershipTeam = async (
  organizationId,
  membershipId,
  payload = {},
  actorUserId
) => {
  const { organization } = await ensureOrgAdminAccess(
    organizationId,
    actorUserId
  );
  const membership = await findOrgMembershipOrThrow(
    organization._id,
    membershipId
  );

  if (membership.role !== "EMPLOYEE") {
    throw new ApiError(400, "Only employees can be assigned or moved to a team");
  }

  if (membership.status === "INACTIVE") {
    throw new ApiError(400, "Cannot assign a team to an inactive membership");
  }

  if (payload.teamId === undefined) {
    throw new ApiError(400, "teamId is required (pass null to unassign)");
  }

  if (payload.teamId === null) {
    membership.teamId = null;
  } else {
    assertValidObjectId(payload.teamId, "team ID");
    const team = await Team.findOne({
      _id: payload.teamId,
      organizationId: organization._id,
    });
    if (!team) {
      throw new ApiError(404, "Team not found in this organization");
    }
    if (!team.isActive) {
      throw new ApiError(400, "Cannot assign an employee to an inactive team");
    }
    membership.teamId = team._id;
  }

  await membership.save();
  return populateMembership(membership);
};

export const updateMembershipStatus = async (
  organizationId,
  membershipId,
  payload = {},
  actorUserId
) => {
  const { organization } = await ensureOrgAdminAccess(
    organizationId,
    actorUserId
  );
  const membership = await findOrgMembershipOrThrow(
    organization._id,
    membershipId
  );

  const nextStatus =
    typeof payload.status === "string"
      ? payload.status.trim().toUpperCase()
      : "";
  if (!["ACTIVE", "INACTIVE"].includes(nextStatus)) {
    throw new ApiError(400, "status must be either ACTIVE or INACTIVE");
  }

  const isOwner = String(organization.ownerUserId) === String(actorUserId);
  const isTargetOwner =
    String(organization.ownerUserId) === String(membership.userId);
  const isSelf = String(membership.userId) === String(actorUserId);

  if (nextStatus === "INACTIVE") {
    if (isSelf) {
      throw new ApiError(403, "You cannot deactivate your own membership");
    }

    if (isTargetOwner) {
      throw new ApiError(403, "Cannot deactivate the organization owner");
    }

    if (membership.role === "ADMIN" && !isOwner) {
      throw new ApiError(
        403,
        "Only the organization owner can deactivate an admin"
      );
    }

    if (membership.role === "ADMIN" && membership.status === "ACTIVE") {
      const activeAdminCount = await OrganizationMembership.countDocuments({
        organizationId: organization._id,
        role: "ADMIN",
        status: "ACTIVE",
      });
      if (activeAdminCount <= 1) {
        throw new ApiError(
          400,
          "Cannot deactivate the last active admin of this organization"
        );
      }
    }
  }

  membership.status = nextStatus;
  await membership.save();
  return populateMembership(membership);
};

export const removeMembership = async (
  organizationId,
  memberId,
  actorUserId
) => {
  const { organization } = await ensureOrgAdminAccess(
    organizationId,
    actorUserId
  );
  const membership = await findOrgMembershipOrThrow(organization._id, memberId);

  const isOwner = String(organization.ownerUserId) === String(actorUserId);
  const isTargetOwner =
    String(organization.ownerUserId) === String(membership.userId);
  const isSelf = String(membership.userId) === String(actorUserId);

  if (isSelf) {
    throw new ApiError(403, "You cannot remove your own membership");
  }

  if (isTargetOwner) {
    throw new ApiError(403, "Cannot remove the organization owner");
  }

  if (membership.role === "ADMIN" && !isOwner) {
    throw new ApiError(
      403,
      "Only the organization owner can remove another admin"
    );
  }

  if (membership.role === "ADMIN" && membership.status === "ACTIVE") {
    const activeAdminCount = await OrganizationMembership.countDocuments({
      organizationId: organization._id,
      role: "ADMIN",
      status: "ACTIVE",
    });
    if (activeAdminCount <= 1) {
      throw new ApiError(
        400,
        "Cannot remove the last active admin of this organization"
      );
    }
  }

  await populateMembership(membership);

  const userEmail = membership.userId?.email;
  if (userEmail) {
    await Invitation.updateMany(
      {
        organizationId: organization._id,
        email: userEmail.toLowerCase(),
        status: "PENDING",
      },
      { $set: { status: "REVOKED" } }
    );
  }

  await OrganizationMembership.findOneAndDelete({
    _id: membership._id,
    organizationId: organization._id,
  });

  return membership;
};
