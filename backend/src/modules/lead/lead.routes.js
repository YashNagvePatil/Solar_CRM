import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware.js";
import * as leadController from "./lead.controller.js";

const router = Router({ mergeParams: true });

router.use(authenticate);

router.post("/", leadController.createLead);
router.get("/", leadController.getLeads);
router.get("/:leadId", leadController.getLeadById);
router.patch("/:leadId", leadController.updateLead);
router.delete("/:leadId", leadController.deleteLead);

export default router;
