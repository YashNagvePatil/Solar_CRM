import express from "express";
import {
  authenticate,
  requireAdmin,
} from "../../middlewares/auth.middleware.js";
import * as organizationController from "./organization.controller.js";

const router = express.Router();

router.use(authenticate);

// Organization setup & details
router.post("/setup", requireAdmin, organizationController.createOrganization);
router.get("/", organizationController.getMyOrganizations);

router
  .route("/:orgId")
  .get(organizationController.getOrganizationDetails)
  .put(organizationController.updateOrganization);

// Teams
router
  .route("/:orgId/teams")
  .get(organizationController.getOrganizationTeams)
  .post(organizationController.createTeam);

router.put("/:orgId/teams/:teamId", organizationController.updateTeam);

// Members
router
  .route("/:orgId/members")
  .get(organizationController.getOrganizationMembers)
  .post(organizationController.addMember);

router
  .route("/:orgId/members/:id")
  .put(organizationController.updateMember)
  .delete(organizationController.removeMember);

export default router;
