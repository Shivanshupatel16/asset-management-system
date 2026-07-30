import express from "express";
import {createAsset,getAsset,deleteAsset,editAsset,approveAsset,rejectAsset,getMyAssets} from "../../handlers/asset/assetHandler.js";
import { validateCreateAsset } from "../../validators/assetValidator.js";
import {authMiddleware} from "../../middlewares/auth.js";

const router = express.Router();
router.post("/assets", validateCreateAsset,authMiddleware, createAsset);
router.get("/assets", authMiddleware, getAsset);
router.delete("/assets/:id", authMiddleware, deleteAsset);
router.put("/assets/:id", authMiddleware, editAsset);
router.put("/assets/:id/approve", authMiddleware, approveAsset);
router.put("/assets/:id/reject", authMiddleware, rejectAsset);
router.get("/assets/my-assets/:userId", authMiddleware, getMyAssets);

export default router;
