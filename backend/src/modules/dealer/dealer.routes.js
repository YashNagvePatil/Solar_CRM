import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware.js";
import * as dealerController from "./dealer.controller.js";

const router = Router();

router.use(authenticate);

router
  .route("/profile")
  .post(dealerController.createDealerProfile)
  .get(dealerController.getCurrentDealerProfile)
  .patch(dealerController.updateDealerProfile);

export default router;
