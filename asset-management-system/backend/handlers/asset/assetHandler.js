import ApiResponse from "../../utils/apiResponses.js";
import {
  createAssetService,
  getAssetService,
  deleteAssetService,
  editAssetService,
  approveAssetService,
  rejectAssetService,
  getMyAssetsService,
} from "../../services/asset/assetsServices.js";

export const createAsset = async (req, res, next) => {
  try {
    const asset = await createAssetService(req.body);
    ApiResponse.send(res, 201, "Asset created successfully", asset);
  } catch (error) {
    next(error);
  }
};

export const getAsset = async (req, res, next) => {
  try {
    const result = await getAssetService(req.query);
    ApiResponse.send(res, 200, "Assets fetched successfully", result);
  } catch (error) {
    next(error);
  }
};

export const deleteAsset = async (req, res, next) => {
  try {
    const asset = await deleteAssetService(req.params.id);
    ApiResponse.send(res, 200, "Asset deleted successfully", asset);
  } catch (error) {
    next(error);
  }
};

export const editAsset = async (req, res, next) => {
  try {
    const asset = await editAssetService(req.params.id, req.body);
    ApiResponse.send(res, 200, "Asset updated successfully", asset);
  } catch (error) {
    next(error);
  }
};

export const approveAsset = async (req, res, next) => {
  try {
    const asset = await approveAssetService(req.params.id);
    ApiResponse.send(res, 200, "Asset approved and assigned successfully", asset);
  } catch (error) {
    next(error);
  }
};

export const rejectAsset = async (req, res, next) => {
  try {
    const asset = await rejectAssetService(req.params.id);
    ApiResponse.send(res, 200, "Asset request rejected successfully", asset);
  } catch (error) {
    next(error);
  }
};

export const getMyAssets = async (req, res, next) => {
  try {
    const result = await getMyAssetsService(req.params.userId, req.query.page, req.query.limit);
    ApiResponse.send(res, 200, "Assets fetched successfully", result);
  } catch (error) {
    next(error);
  }
};