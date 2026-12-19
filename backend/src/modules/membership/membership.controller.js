import * as membershipService from "./membership.service.js";

const getOrganizationId = (req) =>
  req.params?.orgId ?? req.params?.organizationId;

const getActorUserId = (req) => req.user?.id ?? req.user?._id ?? null;

const handleControllerError = (error, res, next) => {
  if (error?.statusCode && error.statusCode < 500) {
    return next(error);
  }

  console.error(error);
  const statusCode =
    error?.statusCode >= 500 && error.statusCode < 600 ? error.statusCode : 500;

  return res.status(statusCode).json({
    success: false,
    message: error?.message || "Internal Server Error",
  });
};

export const inviteTeamMember = async (req, res, next) => {
  try {
    const invitation = await membershipService.inviteTeamMember(
      getOrganizationId(req),
      req.body ?? {},
      getActorUserId(req)
    );

    res.status(201).json({
      success: true,
      message: "Team member invitation sent successfully",
      invitation,
    });
  } catch (error) {
    return handleControllerError(error, res, next);
  }
};

export const getOrganizationInvitations = async (req, res, next) => {
  try {
    const invitations = await membershipService.getOrganizationInvitations(
      getOrganizationId(req),
      req.query ?? {},
      getActorUserId(req)
    );

    res.status(200).json({
      success: true,
      invitations,
    });
  } catch (error) {
    return handleControllerError(error, res, next);
  }
};

export const revokeInvitation = async (req, res, next) => {
  try {
    const invitation = await membershipService.revokeInvitation(
      getOrganizationId(req),
      req.params?.invitationId,
      getActorUserId(req)
    );

    res.status(200).json({
      success: true,
      message: "Invitation revoked successfully",
      invitation,
    });
  } catch (error) {
    return handleControllerError(error, res, next);
  }
};

export const acceptInvitation = async (req, res, next) => {
  try {
    const result = await membershipService.acceptInvitation(
      req.body ?? {},
      getActorUserId(req)
    );

    res.status(200).json({
      success: true,
      message: "Invitation accepted successfully",
      ...result,
    });
  } catch (error) {
    return handleControllerError(error, res, next);
  }
};


export const listOrganizationMembers = async (req, res, next) => {
  try {
    const result = await membershipService.listOrganizationMembers(
      getOrganizationId(req),
      req.query ?? {},
      getActorUserId(req)
    );

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return handleControllerError(error, res, next);
  }
};

export const getMembershipById = async (req, res, next) => {
  try {
    const membership = await membershipService.getMembershipById(
      getOrganizationId(req),
      req.params?.membershipId,
      getActorUserId(req)
    );

    res.status(200).json({
      success: true,
      membership,
    });
  } catch (error) {
    return handleControllerError(error, res, next);
  }
};

export const updateMembershipProfile = async (req, res, next) => {
  try {
    const membership = await membershipService.updateMembershipProfile(
      getOrganizationId(req),
      req.params?.membershipId,
      req.body ?? {},
      getActorUserId(req)
    );

    res.status(200).json({
      success: true,
      message: "Membership profile updated successfully",
      membership,
    });
  } catch (error) {
    return handleControllerError(error, res, next);
  }
};

export const changeMembershipRole = async (req, res, next) => {
  try {
    const membership = await membershipService.changeMembershipRole(
      getOrganizationId(req),
      req.params?.membershipId,
      req.body ?? {},
      getActorUserId(req)
    );

    res.status(200).json({
      success: true,
      message: "Membership role updated successfully",
      membership,
    });
  } catch (error) {
    return handleControllerError(error, res, next);
  }
};

export const assignMembershipTeam = async (req, res, next) => {
  try {
    const membership = await membershipService.assignMembershipTeam(
      getOrganizationId(req),
      req.params?.membershipId,
      req.body ?? {},
      getActorUserId(req)
    );

    res.status(200).json({
      success: true,
      message: "Membership team updated successfully",
      membership,
    });
  } catch (error) {
    return handleControllerError(error, res, next);
  }
};

export const updateMembershipStatus = async (req, res, next) => {
  try {
    const membership = await membershipService.updateMembershipStatus(
      getOrganizationId(req),
      req.params?.membershipId,
      req.body ?? {},
      getActorUserId(req)
    );

    res.status(200).json({
      success: true,
      message: `Membership ${membership.status === "ACTIVE" ? "activated" : "deactivated"} successfully`,
      membership,
    });
  } catch (error) {
    return handleControllerError(error, res, next);
  }
};

export const removeMembership = async (req, res, next) => {
  try {
    const membership = await membershipService.removeMembership(
      getOrganizationId(req),
      req.params?.memberId ?? req.params?.membershipId,
      getActorUserId(req)
    );

    res.status(200).json({
      success: true,
      message: "Membership removed successfully",
      membership,
    });
  } catch (error) {
    return handleControllerError(error, res, next);
  }
};



