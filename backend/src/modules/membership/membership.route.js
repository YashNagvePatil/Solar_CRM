import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware.js";
import * as membershipController from "./membership.controller.js";

const router = Router({ mergeParams: true });

// Organization-scoped team invitation routes (Admin only)
router.post(
  "/organizations/:orgId/invitations",
  authenticate,
  membershipController.inviteTeamMember
);
router.get(
  "/organizations/:orgId/invitations",
  authenticate,
  membershipController.getOrganizationInvitations
);
router.post(
  "/organizations/:orgId/invitations/:invitationId/revoke",
  authenticate,
  membershipController.revokeInvitation
);

// Organization-scoped membership routes (Active member access)
router.get(
  "/organizations/:orgId/memberships",
  authenticate,
  membershipController.listOrganizationMembers
);
router.get(
  "/organizations/:orgId/memberships/:membershipId",
  authenticate,
  membershipController.getMembershipById
);

// Organization-scoped membership update routes (Admin / strict owner auth)
router.patch(
  "/organizations/:orgId/memberships/:membershipId",
  authenticate,
  membershipController.updateMembershipProfile
);
router.patch(
  "/organizations/:orgId/memberships/:membershipId/role",
  authenticate,
  membershipController.changeMembershipRole
);
router.patch(
  "/organizations/:orgId/memberships/:membershipId/team",
  authenticate,
  membershipController.assignMembershipTeam
);
router.patch(
  "/organizations/:orgId/memberships/:membershipId/status",
  authenticate,
  membershipController.updateMembershipStatus
);
router.delete(
  "/organizations/:orgId/memberships/:memberId",
  authenticate,
  membershipController.removeMembership
);

// Public / user invitation acceptance route
router.post("/invitations/accept", membershipController.acceptInvitation);

export default router;
