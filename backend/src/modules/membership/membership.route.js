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

// Public / user invitation acceptance route
router.post("/invitations/accept", membershipController.acceptInvitation);

export default router;
