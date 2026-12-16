import express from "express";
import {
  authenticate,
  requireAdmin,
} from "../../middlewares/auth.middleware.js";
import * as organizationController from "./organization.controller.js";

const router = express.Router();

// Organization setup & details
router.post(
  "/setup",
  authenticate,
  requireAdmin,
  organizationController.createOrganization
);
router.get("/", authenticate, organizationController.getOrganizationDetails);
router.get("/:orgId", authenticate, organizationController.getOrganizationDetails);
router.put("/:orgId", authenticate, organizationController.updateOrganization);

// Teams
router.get("/:orgId/teams", authenticate, organizationController.getOrganizationTeams);
router.post("/:orgId/teams", authenticate, organizationController.createTeam);
router.put("/:orgId/teams/:teamId", authenticate, organizationController.updateTeam);

// Members
router.get(
  "/:orgId/members",
  authenticate,
  organizationController.getOrganizationMembers
);
router.post("/:orgId/members", authenticate, organizationController.addMember);
router.put(
  "/:orgId/members/:id",
  authenticate,
  organizationController.updateMember
);
router.delete(
  "/:orgId/members/:id",
  authenticate,
  organizationController.removeMember
);

export default router;
