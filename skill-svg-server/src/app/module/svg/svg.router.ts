import { Router } from "express";
import { Role } from "../../../generated/prisma/client";
import { multerUpload } from "../../config/multer.config";
import { checkAuth, optionalAuth } from "../../middleware/checkAuth";
import { validateRequest } from "../../middleware/validateRequest";
import { svgController } from "./svg.controller";
import { SvgValidation } from "./svg.validation";

const svgRouter: Router = Router();

// Public; only administrators see icons that are not public
svgRouter.get("/", optionalAuth, validateRequest(SvgValidation.listSvgQuerySchema, "query"), svgController.listSvgFiles);
svgRouter.get(
  "/:slug",
  validateRequest(SvgValidation.serveIconQuerySchema, "query"),
  svgController.serveSvgIcon,
);
svgRouter.get("/:slug", svgController.getSvgBySlug);

// Admin only (checked before the upload is read into memory)
svgRouter.post(
  "/upload",
  checkAuth(Role.ADMIN),
  multerUpload.single("svg"),
  validateRequest(SvgValidation.uploadSvgBodySchema),
  svgController.uploadSvgFile,
);

svgRouter.post(
  "/paste-bulk",
  checkAuth(Role.ADMIN),
  validateRequest(SvgValidation.pasteSvgSchema),
  svgController.bulkPasteSvg,
);

// Track copy events (no auth needed)
svgRouter.post(
  "/:slug/track",
  validateRequest(SvgValidation.trackEventSchema),
  svgController.trackCopy,
);

// Admin only
svgRouter.patch(
  "/:slug",
  checkAuth(Role.ADMIN),
  validateRequest(SvgValidation.updateSvgSchema),
  svgController.updateSvgFile,
);

svgRouter.delete(
  "/:slug",
  checkAuth(Role.ADMIN),
  svgController.deleteSvgFile,
);

export default svgRouter;