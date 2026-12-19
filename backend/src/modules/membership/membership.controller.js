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
