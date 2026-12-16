import Router from "express";
import * as leadController from "./lead.controller.js";

const router = Router();

 router.post("/organizations/:orgId/leads",leadController.createLead );
 router.get("/organizations/:orgId/leads",leadController.getLeads );
 router.get("/organizations/:orgId/leads/:leadId",leadController.getLeadById );
 router.patch("/organizations/:orgId/leads/:leadId",leadController.updateLead );

 export default router;