import mongoose from "mongoose";
import ApiError from "../../helpers/apiError.js";
import User from "../auth/auth.model.js";
import OrganizationMembership from "../membership/organization.models.js";
import Team from "../team/team.models.js";
import Organization from "./organization.models.js";

const VALID_ORG_STATUSES = ["ACTIVE", "SUSPENDED", "CLOSED"];
const VALID_MEMBER_ROLES = ["ADMIN", "EMPLOYEE", "DEALER"];
const VALID_MEMBER_STATUSES = ["INVITED", "ACTIVE", "INACTIVE"];

export const DEFAULT_ORGANIZATION_TEAMS = [
  {
    name: "Sales",
    code: "SALES",
    description: "Handles lead generation, proposals, and customer conversion",
  },
  {
    name: "Operations",
    code: "OPERATIONS",
    description: "Handles site surveys, engineering, and solar installations",
  },
  {
    name: "Support",
    code: "SUPPORT",
    description:
      "Handles post-installation service, maintenance, and customer support",
  },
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

const normalizeSlug = (value) =>
  typeof value === "string"
    ? value
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
    : "";

const isTransactionUnsupportedError = (error) => {
  if (!error) return false;
  const message = error.message || "";
  return (
    error.code === 20 ||
    error.codeName === "IllegalOperation" ||
    /Transaction numbers are only allowed on a replica set member or mongos/i.test(
      message
    ) ||
    /sessions are not supported/i.test(message) ||
    /transactions are not supported/i.test(message)
  );
};

const runWithTransaction = async (work) => {
  let session;
  let transactionStarted = false;

  try {
    session = await mongoose.startSession();
    session.startTransaction();
    transactionStarted = true;

    const result = await work(session);
    await session.commitTransaction();
    return result;
  } catch (error) {
    if (transactionStarted) {
      try {
        await session.abortTransaction();
      } catch {
        // Ignore abort errors if the server rejected the transaction.
      }
    }

    if (isTransactionUnsupportedError(error)) {
      if (session) {
        await session.endSession();
        session = null;
      }
      return work(null);
    }

    throw error;
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

const applySession = (query, session) => (session ? query.session(session) : query);

const ensureOrganizationExists = async (organizationId, session = null) => {
  assertValidObjectId(organizationId, "organization ID");

  const organization = await applySession(
    Organization.findById(organizationId),
    session
  );

  if (!organization) {
    throw new ApiError(404, "Organization not found");
  }

  return organization;
};

const ensureMemberAccess = async (
  organizationId,
  actorUserId,
  { requireAdmin = false } = {}
) => {
  if (!actorUserId) {
    throw new ApiError(401, "Authentication is required");
  }

  assertValidObjectId(actorUserId, "user ID");

  const membership = await OrganizationMembership.findOne({
    organizationId,
    userId: actorUserId,
  });

  if (!membership) {
    throw new ApiError(403, "You are not a member of this organization");
  }

  if (membership.status !== "ACTIVE") {
    throw new ApiError(403, "Your organization membership is not active");
  }

  if (requireAdmin && membership.role !== "ADMIN") {
    throw new ApiError(403, "Only organization admins can perform this action");
  }

  return membership;
};

const findOrganizationMember = async (organizationId, memberIdentifier) => {
  assertValidObjectId(memberIdentifier, "member ID");

  const membership = await OrganizationMembership.findOne({
    organizationId,
    $or: [{ _id: memberIdentifier }, { userId: memberIdentifier }],
  });

  if (!membership) {
    throw new ApiError(404, "Organization member not found");
  }

  return membership;
};

const validateInitialTeams = (teams) => {
  if (teams === undefined) {
    return DEFAULT_ORGANIZATION_TEAMS;
  }

  if (!Array.isArray(teams) || teams.length !== 3) {
    throw new ApiError(
      400,
      "Initial organization setup requires exactly 3 teams"
    );
  }

  const seenCodes = new Set();

  return teams.map((team) => {
    if (
      !team ||
      typeof team.name !== "string" ||
      !team.name.trim() ||
      typeof team.code !== "string" ||
      !team.code.trim()
    ) {
      throw new ApiError(400, "Each team must include a valid name and code");
    }

    const code = team.code.trim().toUpperCase();
    if (seenCodes.has(code)) {
      throw new ApiError(400, `Duplicate team code '${code}' in initial setup`);
    }
    seenCodes.add(code);

    return {
      name: team.name.trim(),
      code,
      ...(typeof team.description === "string" && {
        description: team.description.trim(),
      }),
      isActive: team.isActive ?? true,
    };
  });
};

const ensureValidTeamInOrganization = async (organizationId, teamId) => {
  assertValidObjectId(teamId, "team ID");

  const team = await Team.findOne({ _id: teamId, organizationId });
  if (!team) {
    throw new ApiError(404, "Team not found in this organization");
  }

  if (!team.isActive) {
    throw new ApiError(400, "Cannot assign member to an inactive team");
  }

  return team;
};

const validateInitialMembers = async (membersInput, ownerUserId) => {
  if (membersInput === undefined) {
    return [];
  }

  if (!Array.isArray(membersInput)) {
    throw new ApiError(400, "Initial members must be an array");
  }

  const seenUserIds = new Set([ownerUserId.toString()]);
  const validated = [];

  for (const item of membersInput) {
    if (!item || typeof item !== "object") {
      throw new ApiError(400, "Each initial member must be an object");
    }

    assertValidObjectId(item.userId, "member user ID");
    const userIdStr = item.userId.toString();

    if (seenUserIds.has(userIdStr)) {
      throw new ApiError(
        409,
        "Duplicate user in initial organization members"
      );
    }
    seenUserIds.add(userIdStr);

    const normalizedRole =
      typeof item.role === "string" ? item.role.trim().toUpperCase() : "";
    if (!VALID_MEMBER_ROLES.includes(normalizedRole)) {
      throw new ApiError(
        400,
        `Invalid member role. Must be one of: ${VALID_MEMBER_ROLES.join(", ")}`
      );
    }

    let normalizedStatus;
    if (item.status !== undefined) {
      normalizedStatus =
        typeof item.status === "string" ? item.status.trim().toUpperCase() : "";
      if (!VALID_MEMBER_STATUSES.includes(normalizedStatus)) {
        throw new ApiError(
          400,
          `Invalid member status. Must be one of: ${VALID_MEMBER_STATUSES.join(", ")}`
        );
      }
    }

    if (item.permissions !== undefined && !Array.isArray(item.permissions)) {
      throw new ApiError(400, "Permissions must be an array of strings");
    }

    const user = await User.findById(item.userId);
    if (!user) {
      throw new ApiError(404, `User not found for initial member: ${item.userId}`);
    }
    if (!user.isActive) {
      throw new ApiError(
        400,
        `Cannot add deactivated user to organization: ${item.userId}`
      );
    }

    validated.push({
      userId: user._id,
      role: normalizedRole,
      teamCode:
        typeof item.teamCode === "string" && item.teamCode.trim()
          ? item.teamCode.trim().toUpperCase()
          : undefined,
      teamId: item.teamId,
      ...(normalizedStatus !== undefined && { status: normalizedStatus }),
      ...(item.permissions !== undefined && { permissions: item.permissions }),
      ...(typeof item.employeeCode === "string" && {
        employeeCode: item.employeeCode.trim(),
      }),
      ...(typeof item.dealerCode === "string" && {
        dealerCode: item.dealerCode.trim(),
      }),
    });
  }

  return validated;
};

/**
 * Create an organization along with 3 initial teams and initial members (including the active ADMIN owner).
 */
export const createOrganization = async (data = {}, actorUserId = null) => {
  const {
    name,
    slug,
    contactEmail,
    contactMobile,
    teams,
    adminPermissions,
    members,
    initialMembers,
  } = data;
  const ownerUserId = actorUserId || data.ownerUserId;

  if (typeof name !== "string" || !name.trim()) {
    throw new ApiError(400, "Organization name is required");
  }

  if (!ownerUserId) {
    throw new ApiError(401, "Admin user authentication is required");
  }
  assertValidObjectId(ownerUserId, "owner user ID");

  if (slug !== undefined && (typeof slug !== "string" || !slug.trim())) {
    throw new ApiError(400, "Organization slug must be a non-empty string");
  }

  const normalizedSlug = normalizeSlug(slug ?? name);
  if (!normalizedSlug) {
    throw new ApiError(400, "A valid organization slug is required");
  }

  const initialTeams = validateInitialTeams(teams);

  const ownerUser = await User.findById(ownerUserId);
  if (!ownerUser) {
    throw new ApiError(404, "Admin user not found");
  }

  if (!ownerUser.isActive) {
    throw new ApiError(403, "Your account is deactivated");
  }

  if (ownerUser.role !== "admin") {
    throw new ApiError(403, "Only an admin user can create an organization");
  }

  const resolvedInitialMembers = await validateInitialMembers(
    members ?? initialMembers,
    ownerUser._id
  );

  const existingOrg = await Organization.findOne({ slug: normalizedSlug });
  if (existingOrg) {
    throw new ApiError(409, "An organization with this slug already exists");
  }

  try {
    return await runWithTransaction(async (session) => {
      const sessionOptions = session ? { session } : {};
      let createdOrgId = null;

      try {
        const duplicateInTx = await applySession(
          Organization.findOne({ slug: normalizedSlug }),
          session
        );
        if (duplicateInTx) {
          throw new ApiError(
            409,
            "An organization with this slug already exists"
          );
        }

        const [organization] = await Organization.create(
          [
            {
              name: name.trim(),
              slug: normalizedSlug,
              ownerUserId: ownerUser._id,
              ...(typeof contactEmail === "string" && {
                contactEmail: contactEmail.trim().toLowerCase(),
              }),
              ...(typeof contactMobile === "string" && {
                contactMobile: contactMobile.trim(),
              }),
              status: "ACTIVE",
            },
          ],
          sessionOptions
        );

        createdOrgId = organization._id;

        const createdTeams = await Team.insertMany(
          initialTeams.map((team) => ({
            ...team,
            organizationId: organization._id,
          })),
          sessionOptions
        );

        const teamsByCode = new Map(
          createdTeams.map((team) => [team.code, team._id])
        );
        const teamsById = new Set(
          createdTeams.map((team) => team._id.toString())
        );

        const membershipDocs = [
          {
            organizationId: organization._id,
            userId: ownerUser._id,
            role: "ADMIN",
            status: "ACTIVE",
            permissions: Array.isArray(adminPermissions)
              ? adminPermissions
              : [],
          },
          ...resolvedInitialMembers.map((member) => {
            let resolvedTeamId = null;
            if (member.teamCode) {
              resolvedTeamId = teamsByCode.get(member.teamCode) ?? null;
              if (!resolvedTeamId) {
                throw new ApiError(
                  404,
                  `Team with code '${member.teamCode}' not found in initial setup`
                );
              }
            } else if (member.teamId !== undefined && member.teamId !== null) {
              if (!teamsById.has(member.teamId.toString())) {
                throw new ApiError(
                  404,
                  `Team '${member.teamId}' not found in initial setup`
                );
              }
              resolvedTeamId = member.teamId;
            }

            const { teamCode: _teamCode, teamId: _teamId, ...rest } = member;
            return {
              ...rest,
              organizationId: organization._id,
              ...(resolvedTeamId && { teamId: resolvedTeamId }),
            };
          }),
        ];

        const createdMemberships = await OrganizationMembership.insertMany(
          membershipDocs,
          sessionOptions
        );

        return {
          organization,
          teams: createdTeams,
          membership: createdMemberships[0],
          members: createdMemberships,
        };
      } catch (error) {
        if (!session && createdOrgId) {
          await Promise.allSettled([
            OrganizationMembership.deleteMany({ organizationId: createdOrgId }),
            Team.deleteMany({ organizationId: createdOrgId }),
            Organization.deleteOne({ _id: createdOrgId }),
          ]);
        }
        throw error;
      }
    });
  } catch (error) {
    if (error?.code === 11000) {
      throw new ApiError(409, "An organization with this slug already exists");
    }
    throw error;
  }
};

/**
 * Retrieve organizations belonging to the authenticated user.
 */
export const getMyOrganizations = async (actorUserId) => {
  if (!actorUserId) {
    throw new ApiError(401, "Authentication is required");
  }
  assertValidObjectId(actorUserId, "user ID");

  const memberships = await OrganizationMembership.find({
    userId: actorUserId,
    status: "ACTIVE",
  }).sort({ createdAt: 1 });

  const organizationIds = memberships.map((m) => m.organizationId);

  const organizations = await Organization.find(
    organizationIds.length > 0
      ? { _id: { $in: organizationIds } }
      : { ownerUserId: actorUserId }
  )
    .populate("ownerUserId", "name email phone role")
    .sort({ createdAt: 1 });

  if (!organizations.length) {
    throw new ApiError(404, "Organization not found");
  }

  return organizations;
};

/**
 * Retrieve organization details by ID, verifying membership when actorUserId is supplied.
 */
export const getOrganizationDetails = async (
  organizationId,
  actorUserId = null
) => {
  assertValidObjectId(organizationId, "organization ID");

  const organization = await Organization.findById(organizationId).populate(
    "ownerUserId",
    "name email phone role"
  );

  if (!organization) {
    throw new ApiError(404, "Organization not found");
  }

  if (actorUserId) {
    await ensureMemberAccess(organization._id, actorUserId);
  }

  return organization;
};

/**
 * Update organization details after checking existence and admin authorization.
 */
export const updateOrganization = async (
  organizationId,
  updateData = {},
  actorUserId
) => {
  const organization = await ensureOrganizationExists(organizationId);
  await ensureMemberAccess(organization._id, actorUserId, {
    requireAdmin: true,
  });

  const updates = {};

  if (updateData.name !== undefined) {
    if (typeof updateData.name !== "string" || !updateData.name.trim()) {
      throw new ApiError(400, "Organization name must be a non-empty string");
    }
    updates.name = updateData.name.trim();
  }

  if (updateData.slug !== undefined) {
    const normalizedSlug = normalizeSlug(updateData.slug);
    if (!normalizedSlug) {
      throw new ApiError(400, "Organization slug must be a non-empty string");
    }

    const existingWithSlug = await Organization.findOne({
      slug: normalizedSlug,
      _id: { $ne: organization._id },
    });
    if (existingWithSlug) {
      throw new ApiError(409, "An organization with this slug already exists");
    }

    updates.slug = normalizedSlug;
  }

  if (updateData.contactEmail !== undefined) {
    if (typeof updateData.contactEmail !== "string") {
      throw new ApiError(400, "Contact email must be a string");
    }
    updates.contactEmail = updateData.contactEmail.trim().toLowerCase();
  }

  if (updateData.contactMobile !== undefined) {
    if (typeof updateData.contactMobile !== "string") {
      throw new ApiError(400, "Contact mobile must be a string");
    }
    updates.contactMobile = updateData.contactMobile.trim();
  }

  if (updateData.status !== undefined) {
    const normalizedStatus =
      typeof updateData.status === "string"
        ? updateData.status.trim().toUpperCase()
        : "";
    if (!VALID_ORG_STATUSES.includes(normalizedStatus)) {
      throw new ApiError(
        400,
        `Invalid organization status. Must be one of: ${VALID_ORG_STATUSES.join(", ")}`
      );
    }
    updates.status = normalizedStatus;
  }

  if (Object.keys(updates).length === 0) {
    throw new ApiError(400, "No valid fields provided for organization update");
  }

  try {
    const updatedOrganization = await Organization.findByIdAndUpdate(
      organization._id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updatedOrganization) {
      throw new ApiError(404, "Organization not found");
    }

    return updatedOrganization;
  } catch (error) {
    if (error?.code === 11000) {
      throw new ApiError(409, "An organization with this slug already exists");
    }
    throw error;
  }
};

/**
 * Get all teams belonging to an organization.
 */
export const getOrganizationTeams = async (
  organizationId,
  filters = {},
  actorUserId = null
) => {
  const organization = await ensureOrganizationExists(organizationId);

  if (actorUserId) {
    await ensureMemberAccess(organization._id, actorUserId);
  }

  const query = { organizationId: organization._id };

  if (filters.isActive !== undefined) {
    if (typeof filters.isActive !== "boolean") {
      throw new ApiError(400, "isActive filter must be a boolean");
    }
    query.isActive = filters.isActive;
  }

  if (typeof filters.code === "string" && filters.code.trim()) {
    query.code = filters.code.trim().toUpperCase();
  }

  return Team.find(query).sort({ createdAt: 1 });
};

/**
 * Create a new team within an organization.
 */
export const createTeam = async (organizationId, teamData = {}, actorUserId) => {
  const organization = await ensureOrganizationExists(organizationId);
  await ensureMemberAccess(organization._id, actorUserId, {
    requireAdmin: true,
  });

  const { name, code, description, isActive } = teamData;

  if (typeof name !== "string" || !name.trim()) {
    throw new ApiError(400, "Team name is required");
  }

  if (typeof code !== "string" || !code.trim()) {
    throw new ApiError(400, "Team code is required");
  }

  if (isActive !== undefined && typeof isActive !== "boolean") {
    throw new ApiError(400, "Team isActive must be a boolean");
  }

  const normalizedCode = code.trim().toUpperCase();

  const existingTeam = await Team.findOne({
    organizationId: organization._id,
    code: normalizedCode,
  });
  if (existingTeam) {
    throw new ApiError(
      409,
      "A team with this code already exists in the organization"
    );
  }

  try {
    return await Team.create({
      organizationId: organization._id,
      name: name.trim(),
      code: normalizedCode,
      ...(typeof description === "string" && {
        description: description.trim(),
      }),
      isActive: isActive ?? true,
    });
  } catch (error) {
    if (error?.code === 11000) {
      throw new ApiError(
        409,
        "A team with this code already exists in the organization"
      );
    }
    throw error;
  }
};

/**
 * Update an existing team belonging to an organization.
 */
export const updateTeam = async (
  organizationId,
  teamId,
  updateData = {},
  actorUserId
) => {
  const organization = await ensureOrganizationExists(organizationId);
  await ensureMemberAccess(organization._id, actorUserId, {
    requireAdmin: true,
  });

  assertValidObjectId(teamId, "team ID");

  const existingTeam = await Team.findOne({
    _id: teamId,
    organizationId: organization._id,
  });
  if (!existingTeam) {
    throw new ApiError(404, "Team not found in this organization");
  }

  const updates = {};

  if (updateData.name !== undefined) {
    if (typeof updateData.name !== "string" || !updateData.name.trim()) {
      throw new ApiError(400, "Team name must be a non-empty string");
    }
    updates.name = updateData.name.trim();
  }

  if (updateData.code !== undefined) {
    if (typeof updateData.code !== "string" || !updateData.code.trim()) {
      throw new ApiError(400, "Team code must be a non-empty string");
    }
    const normalizedCode = updateData.code.trim().toUpperCase();

    const duplicateCode = await Team.findOne({
      organizationId: organization._id,
      code: normalizedCode,
      _id: { $ne: existingTeam._id },
    });
    if (duplicateCode) {
      throw new ApiError(
        409,
        "A team with this code already exists in the organization"
      );
    }

    updates.code = normalizedCode;
  }

  if (updateData.description !== undefined) {
    if (typeof updateData.description !== "string") {
      throw new ApiError(400, "Team description must be a string");
    }
    updates.description = updateData.description.trim();
  }

  if (updateData.isActive !== undefined) {
    if (typeof updateData.isActive !== "boolean") {
      throw new ApiError(400, "Team isActive must be a boolean");
    }
    updates.isActive = updateData.isActive;
  }

  if (Object.keys(updates).length === 0) {
    throw new ApiError(400, "No valid fields provided for team update");
  }

  try {
    const updatedTeam = await Team.findOneAndUpdate(
      { _id: existingTeam._id, organizationId: organization._id },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updatedTeam) {
      throw new ApiError(404, "Team not found in this organization");
    }

    return updatedTeam;
  } catch (error) {
    if (error?.code === 11000) {
      throw new ApiError(
        409,
        "A team with this code already exists in the organization"
      );
    }
    throw error;
  }
};

/**
 * Get all members belonging to an organization.
 */
export const getOrganizationMembers = async (
  organizationId,
  filters = {},
  actorUserId = null
) => {
  const organization = await ensureOrganizationExists(organizationId);

  if (actorUserId) {
    await ensureMemberAccess(organization._id, actorUserId);
  }

  const query = { organizationId: organization._id };

  if (filters.role !== undefined) {
    const normalizedRole =
      typeof filters.role === "string" ? filters.role.trim().toUpperCase() : "";
    if (!VALID_MEMBER_ROLES.includes(normalizedRole)) {
      throw new ApiError(
        400,
        `Invalid role filter. Must be one of: ${VALID_MEMBER_ROLES.join(", ")}`
      );
    }
    query.role = normalizedRole;
  }

  if (filters.status !== undefined) {
    const normalizedStatus =
      typeof filters.status === "string"
        ? filters.status.trim().toUpperCase()
        : "";
    if (!VALID_MEMBER_STATUSES.includes(normalizedStatus)) {
      throw new ApiError(
        400,
        `Invalid status filter. Must be one of: ${VALID_MEMBER_STATUSES.join(", ")}`
      );
    }
    query.status = normalizedStatus;
  }

  if (filters.teamId !== undefined) {
    if (filters.teamId === null) {
      query.teamId = null;
    } else {
      assertValidObjectId(filters.teamId, "team ID");
      query.teamId = filters.teamId;
    }
  }

  return OrganizationMembership.find(query)
    .populate("userId", "name email phone role isActive")
    .populate("teamId", "name code isActive")
    .sort({ createdAt: 1 });
};

/**
 * Add a user as a member of an organization and assign a role.
 */
export const addMember = async (
  organizationId,
  memberData = {},
  actorUserId
) => {
  const organization = await ensureOrganizationExists(organizationId);
  await ensureMemberAccess(organization._id, actorUserId, {
    requireAdmin: true,
  });

  const {
    userId,
    role,
    teamId,
    status,
    permissions,
    employeeCode,
    dealerCode,
  } = memberData;

  assertValidObjectId(userId, "user ID");

  const normalizedRole =
    typeof role === "string" ? role.trim().toUpperCase() : "";
  if (!VALID_MEMBER_ROLES.includes(normalizedRole)) {
    throw new ApiError(
      400,
      `Invalid member role. Must be one of: ${VALID_MEMBER_ROLES.join(", ")}`
    );
  }

  let normalizedStatus;
  if (status !== undefined) {
    normalizedStatus =
      typeof status === "string" ? status.trim().toUpperCase() : "";
    if (!VALID_MEMBER_STATUSES.includes(normalizedStatus)) {
      throw new ApiError(
        400,
        `Invalid member status. Must be one of: ${VALID_MEMBER_STATUSES.join(", ")}`
      );
    }
  }

  if (permissions !== undefined && !Array.isArray(permissions)) {
    throw new ApiError(400, "Permissions must be an array of strings");
  }

  const targetUser = await User.findById(userId);
  if (!targetUser) {
    throw new ApiError(404, "User not found");
  }

  if (!targetUser.isActive) {
    throw new ApiError(400, "Cannot add a deactivated user to an organization");
  }

  const existingMembership = await OrganizationMembership.findOne({
    organizationId: organization._id,
    userId: targetUser._id,
  });
  if (existingMembership) {
    throw new ApiError(409, "User is already a member of this organization");
  }

  if (teamId !== undefined && teamId !== null) {
    await ensureValidTeamInOrganization(organization._id, teamId);
  }

  try {
    return await OrganizationMembership.create({
      organizationId: organization._id,
      userId: targetUser._id,
      role: normalizedRole,
      ...(teamId !== undefined && { teamId }),
      ...(normalizedStatus !== undefined && { status: normalizedStatus }),
      ...(permissions !== undefined && { permissions }),
      ...(typeof employeeCode === "string" && {
        employeeCode: employeeCode.trim(),
      }),
      ...(typeof dealerCode === "string" && {
        dealerCode: dealerCode.trim(),
      }),
    });
  } catch (error) {
    if (error?.code === 11000) {
      throw new ApiError(409, "User is already a member of this organization");
    }
    throw error;
  }
};

/**
 * Update an organization member's role, team, status, or metadata after checking existence.
 */
export const updateMember = async (
  organizationId,
  memberId,
  updateData = {},
  actorUserId
) => {
  const organization = await ensureOrganizationExists(organizationId);
  await ensureMemberAccess(organization._id, actorUserId, {
    requireAdmin: true,
  });

  const existingMember = await findOrganizationMember(
    organization._id,
    memberId
  );

  const isOwner =
    existingMember.userId.toString() === organization.ownerUserId.toString();

  const updates = {};

  if (updateData.role !== undefined) {
    const normalizedRole =
      typeof updateData.role === "string"
        ? updateData.role.trim().toUpperCase()
        : "";
    if (!VALID_MEMBER_ROLES.includes(normalizedRole)) {
      throw new ApiError(
        400,
        `Invalid member role. Must be one of: ${VALID_MEMBER_ROLES.join(", ")}`
      );
    }
    if (isOwner && normalizedRole !== "ADMIN") {
      throw new ApiError(403, "Cannot change the role of the organization owner");
    }
    updates.role = normalizedRole;
  }

  if (updateData.status !== undefined) {
    const normalizedStatus =
      typeof updateData.status === "string"
        ? updateData.status.trim().toUpperCase()
        : "";
    if (!VALID_MEMBER_STATUSES.includes(normalizedStatus)) {
      throw new ApiError(
        400,
        `Invalid member status. Must be one of: ${VALID_MEMBER_STATUSES.join(", ")}`
      );
    }
    if (isOwner && normalizedStatus !== "ACTIVE") {
      throw new ApiError(403, "Cannot deactivate the organization owner");
    }
    updates.status = normalizedStatus;
  }

  if (updateData.teamId !== undefined) {
    if (updateData.teamId === null) {
      updates.teamId = null;
    } else {
      await ensureValidTeamInOrganization(organization._id, updateData.teamId);
      updates.teamId = updateData.teamId;
    }
  }

  if (updateData.permissions !== undefined) {
    if (!Array.isArray(updateData.permissions)) {
      throw new ApiError(400, "Permissions must be an array of strings");
    }
    updates.permissions = updateData.permissions;
  }

  if (updateData.employeeCode !== undefined) {
    if (typeof updateData.employeeCode !== "string") {
      throw new ApiError(400, "Employee code must be a string");
    }
    updates.employeeCode = updateData.employeeCode.trim();
  }

  if (updateData.dealerCode !== undefined) {
    if (typeof updateData.dealerCode !== "string") {
      throw new ApiError(400, "Dealer code must be a string");
    }
    updates.dealerCode = updateData.dealerCode.trim();
  }

  if (Object.keys(updates).length === 0) {
    throw new ApiError(400, "No valid fields provided for member update");
  }

  const updatedMember = await OrganizationMembership.findOneAndUpdate(
    { _id: existingMember._id, organizationId: organization._id },
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!updatedMember) {
    throw new ApiError(404, "Organization member not found");
  }

  return updatedMember;
};

/**
 * Remove a member from an organization after checking organization and member existence.
 */
export const removeMember = async (organizationId, memberId, actorUserId) => {
  const organization = await ensureOrganizationExists(organizationId);
  await ensureMemberAccess(organization._id, actorUserId, {
    requireAdmin: true,
  });

  const existingMember = await findOrganizationMember(
    organization._id,
    memberId
  );

  if (
    existingMember.userId.toString() === organization.ownerUserId.toString()
  ) {
    throw new ApiError(403, "Cannot remove the organization owner");
  }

  if (existingMember.role === "ADMIN" && existingMember.status === "ACTIVE") {
    const activeAdminCount = await OrganizationMembership.countDocuments({
      organizationId: organization._id,
      role: "ADMIN",
      status: "ACTIVE",
    });

    if (activeAdminCount <= 1) {
      throw new ApiError(
        400,
        "Cannot remove the last active admin from the organization"
      );
    }
  }

  await OrganizationMembership.deleteOne({
    _id: existingMember._id,
    organizationId: organization._id,
  });

  return existingMember;
};
