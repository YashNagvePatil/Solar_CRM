import * as organizationService from "./organization.service.js";

const getOrganizationId = (req) =>
  req.params?.orgId ?? req.params?.organizationId ?? req.params?.id;

const getMemberId = (req) =>
  req.params?.id ?? req.params?.memberId ?? req.params?.userId;

const getActorUserId = (req) => req.user?.id ?? req.user?._id ?? null;

const parseBooleanFilter = (value) => {
  if (value === undefined) return undefined;
  if (value === true || value === "true") return true;
  if (value === false || value === "false") return false;
  return value;
};

/**
 * Create a new organization with 3 initial teams and admin membership.
 */
export const createOrganization = async (req, res, next) => {
  try {
    const result = await organizationService.createOrganization(
      req.body ?? {},
      getActorUserId(req)
    );

    res.status(201).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get organizations belonging to the authenticated user.
 */
export const getMyOrganizations = async (req, res, next) => {
  try {
    if (req.query?.orgId) {
      return getOrganizationDetails(req, res, next);
    }

    const organizations = await organizationService.getMyOrganizations(
      getActorUserId(req)
    );

    res.status(200).json({
      success: true,
      organization: organizations[0],
      organizations,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get organization details by organization ID.
 */
export const getOrganizationDetails = async (req, res, next) => {
  try {
    const organizationId = getOrganizationId(req) ?? req.query?.orgId;
    if (!organizationId) {
      return getMyOrganizations(req, res, next);
    }

    const organization = await organizationService.getOrganizationDetails(
      organizationId,
      getActorUserId(req)
    );

    res.status(200).json({
      success: true,
      organization,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update organization details.
 */
export const updateOrganization = async (req, res, next) => {
  try {
    const organization = await organizationService.updateOrganization(
      getOrganizationId(req),
      req.body ?? {},
      getActorUserId(req)
    );

    res.status(200).json({
      success: true,
      organization,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get teams belonging to an organization.
 */
export const getOrganizationTeams = async (req, res, next) => {
  try {
    const filters = {};
    if (req.query?.isActive !== undefined) {
      filters.isActive = parseBooleanFilter(req.query.isActive);
    }
    if (req.query?.code !== undefined) {
      filters.code = req.query.code;
    }

    const teams = await organizationService.getOrganizationTeams(
      getOrganizationId(req),
      filters,
      getActorUserId(req)
    );

    res.status(200).json({
      success: true,
      teams,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create a team inside an organization.
 */
export const createTeam = async (req, res, next) => {
  try {
    const team = await organizationService.createTeam(
      getOrganizationId(req),
      req.body ?? {},
      getActorUserId(req)
    );

    res.status(201).json({
      success: true,
      team,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update a team inside an organization.
 */
export const updateTeam = async (req, res, next) => {
  try {
    const team = await organizationService.updateTeam(
      getOrganizationId(req),
      req.params?.teamId,
      req.body ?? {},
      getActorUserId(req)
    );

    res.status(200).json({
      success: true,
      team,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get members belonging to an organization.
 */
export const getOrganizationMembers = async (req, res, next) => {
  try {
    const filters = {};
    if (req.query?.role !== undefined) {
      filters.role = req.query.role;
    }
    if (req.query?.status !== undefined) {
      filters.status = req.query.status;
    }
    if (req.query?.teamId !== undefined) {
      filters.teamId = req.query.teamId === "null" ? null : req.query.teamId;
    }

    const members = await organizationService.getOrganizationMembers(
      getOrganizationId(req),
      filters,
      getActorUserId(req)
    );

    res.status(200).json({
      success: true,
      members,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Add a member to an organization and assign a role.
 */
export const addMember = async (req, res, next) => {
  try {
    const member = await organizationService.addMember(
      getOrganizationId(req),
      req.body ?? {},
      getActorUserId(req)
    );

    res.status(201).json({
      success: true,
      member,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update an organization member.
 */
export const updateMember = async (req, res, next) => {
  try {
    const member = await organizationService.updateMember(
      getOrganizationId(req),
      getMemberId(req),
      req.body ?? {},
      getActorUserId(req)
    );

    res.status(200).json({
      success: true,
      member,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Remove a member from an organization.
 */
export const removeMember = async (req, res, next) => {
  try {
    const member = await organizationService.removeMember(
      getOrganizationId(req),
      getMemberId(req),
      getActorUserId(req)
    );

    res.status(200).json({
      success: true,
      message: "Member removed successfully",
      member,
    });
  } catch (error) {
    next(error);
  }
};
