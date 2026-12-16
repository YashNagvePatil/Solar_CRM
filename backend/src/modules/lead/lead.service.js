import crypto from "crypto";
import mongoose from "mongoose";
import ApiError from "../../helpers/apiError.js";
import Organization from "../organization/organization.models.js";
import OrganizationMembership from "../membership/organization.models.js";
import Lead from "./lead.models.js";

export const VALID_LEAD_STATUSES = [
  "SUBMITTED",
  "PENDING_SBI",
  "PENDING_INSTALLMENT",
  "PENDING_MEBC",
  "PENDING_ADMIN",
  "RETURNED",
  "REJECTED",
  "APPROVED",
];

const isValidObjectId = (value) =>
  Boolean(value) &&
  mongoose.Types.ObjectId.isValid(value) &&
  (typeof value !== "string" || /^[0-9a-fA-F]{24}$/.test(value));

const assertValidObjectId = (value, label) => {
  if (!isValidObjectId(value)) {
    throw new ApiError(400, `Valid ${label} is required`);
  }
};

const ensureOrganizationAndMember = async (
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

const generateLeadNumber = () => {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randomPart = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `LD-${datePart}-${randomPart}`;
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const createLead = async (organizationId, payload = {}, actorUserId) => {
  const { membership } = await ensureOrganizationAndMember(
    organizationId,
    actorUserId
  );

  const dealerId =
    payload.dealerId ??
    (membership.role === "DEALER" ? membership._id : undefined);
  assertValidObjectId(dealerId, "dealer ID");

  const customerInput = payload.customer;
  if (!customerInput || typeof customerInput !== "object") {
    throw new ApiError(400, "Customer details are required");
  }

  const fullName =
    typeof customerInput.fullName === "string"
      ? customerInput.fullName.trim()
      : "";
  const mobile =
    typeof customerInput.mobile === "string" ? customerInput.mobile.trim() : "";

  if (!fullName) {
    throw new ApiError(400, "Customer fullName is required");
  }
  if (!mobile) {
    throw new ApiError(400, "Customer mobile is required");
  }

  const leadDoc = {
    organizationId,
    dealerId,
    leadNumber: generateLeadNumber(),
    customer: {
      fullName,
      mobile,
      ...(typeof customerInput.email === "string" && customerInput.email.trim()
        ? { email: customerInput.email.trim().toLowerCase() }
        : {}),
      ...(typeof customerInput.address === "string" &&
      customerInput.address.trim()
        ? { address: customerInput.address.trim() }
        : {}),
    },
  };

  if (payload.currentTeamId !== undefined && payload.currentTeamId !== null) {
    assertValidObjectId(payload.currentTeamId, "team ID");
    leadDoc.currentTeamId = payload.currentTeamId;
  }

  if (
    payload.currentEmployeeId !== undefined &&
    payload.currentEmployeeId !== null
  ) {
    assertValidObjectId(payload.currentEmployeeId, "employee ID");
    leadDoc.currentEmployeeId = payload.currentEmployeeId;
    leadDoc.assignedAt = new Date();
  }

  return Lead.create(leadDoc);
};

export const getLeads = async (organizationId, query = {}, actorUserId) => {
  await ensureOrganizationAndMember(organizationId, actorUserId);

  const filter = { organizationId };

  if (query.currentStatus) {
    if (!VALID_LEAD_STATUSES.includes(query.currentStatus)) {
      throw new ApiError(400, "Invalid lead status filter");
    }
    filter.currentStatus = query.currentStatus;
  }

  if (query.dealerId) {
    assertValidObjectId(query.dealerId, "dealer ID");
    filter.dealerId = query.dealerId;
  }

  if (query.currentTeamId) {
    assertValidObjectId(query.currentTeamId, "team ID");
    filter.currentTeamId = query.currentTeamId;
  }

  if (query.currentEmployeeId) {
    assertValidObjectId(query.currentEmployeeId, "employee ID");
    filter.currentEmployeeId = query.currentEmployeeId;
  }

  if (typeof query.search === "string" && query.search.trim()) {
    const regex = new RegExp(escapeRegex(query.search.trim()), "i");
    filter.$or = [
      { leadNumber: regex },
      { "customer.fullName": regex },
      { "customer.mobile": regex },
      { "customer.email": regex },
    ];
  }

  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 20));
  const skip = (page - 1) * limit;

  const [leads, total] = await Promise.all([
    Lead.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Lead.countDocuments(filter),
  ]);

  return {
    leads,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
};

export const getLeadById = async (organizationId, leadId, actorUserId) => {
  await ensureOrganizationAndMember(organizationId, actorUserId);
  assertValidObjectId(leadId, "lead ID");

  const lead = await Lead.findOne({ _id: leadId, organizationId });
  if (!lead) {
    throw new ApiError(404, "Lead not found");
  }

  return lead;
};

export const updateLead = async (
  organizationId,
  leadId,
  payload = {},
  actorUserId
) => {
  await ensureOrganizationAndMember(organizationId, actorUserId);
  assertValidObjectId(leadId, "lead ID");

  const updates = {};

  if (payload.customer !== undefined) {
    if (!payload.customer || typeof payload.customer !== "object") {
      throw new ApiError(400, "Customer must be an object");
    }

    const { fullName, mobile, email, address } = payload.customer;
    if (fullName !== undefined) {
      if (typeof fullName !== "string" || !fullName.trim()) {
        throw new ApiError(400, "Customer fullName cannot be empty");
      }
      updates["customer.fullName"] = fullName.trim();
    }
    if (mobile !== undefined) {
      if (typeof mobile !== "string" || !mobile.trim()) {
        throw new ApiError(400, "Customer mobile cannot be empty");
      }
      updates["customer.mobile"] = mobile.trim();
    }
    if (email !== undefined) {
      updates["customer.email"] =
        typeof email === "string" ? email.trim().toLowerCase() : "";
    }
    if (address !== undefined) {
      updates["customer.address"] =
        typeof address === "string" ? address.trim() : "";
    }
  }

  if (payload.currentStatus !== undefined) {
    if (!VALID_LEAD_STATUSES.includes(payload.currentStatus)) {
      throw new ApiError(400, "Invalid lead status");
    }
    updates.currentStatus = payload.currentStatus;
    if (payload.currentStatus === "APPROVED") {
      updates.completedAt = new Date();
    }
  }

  if (payload.currentTeamId !== undefined) {
    if (payload.currentTeamId !== null) {
      assertValidObjectId(payload.currentTeamId, "team ID");
    }
    updates.currentTeamId = payload.currentTeamId;
  }

  if (payload.currentEmployeeId !== undefined) {
    if (payload.currentEmployeeId !== null) {
      assertValidObjectId(payload.currentEmployeeId, "employee ID");
      updates.assignedAt = new Date();
    }
    updates.currentEmployeeId = payload.currentEmployeeId;
  }

  if (payload.receivedAt !== undefined) {
    updates.receivedAt = payload.receivedAt;
  }

  if (Object.keys(updates).length === 0) {
    throw new ApiError(400, "No valid fields provided for update");
  }

  const updatedLead = await Lead.findOneAndUpdate(
    { _id: leadId, organizationId },
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!updatedLead) {
    throw new ApiError(404, "Lead not found");
  }

  return updatedLead;
};

export const deleteLead = async (organizationId, leadId, actorUserId) => {
  await ensureOrganizationAndMember(organizationId, actorUserId, {
    requireAdmin: true,
  });
  assertValidObjectId(leadId, "lead ID");

  const deletedLead = await Lead.findOneAndDelete({
    _id: leadId,
    organizationId,
  });

  if (!deletedLead) {
    throw new ApiError(404, "Lead not found");
  }

  return deletedLead;
};
