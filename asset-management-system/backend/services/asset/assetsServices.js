import Asset from "../../models/assets.js";
import AppError from "../../utils/AppError.js";

export const createAssetService = async (data) => {
  try {
    const lastAsset = await Asset.findOne().sort({ _id: -1 });
    let nextNumber = 1;
    if (lastAsset) {
      nextNumber = Number(lastAsset.assetId.split("-")[1]) + 1;
    }
    data.assetId = `AST-${String(nextNumber).padStart(3, "0")}`;
    const asset = new Asset(data);
    await asset.save();
    return asset;
  } catch (error) {
    throw new AppError("An unexpected error occurred while creating the asset", 500);
  }
};

export const getAssetService = async ({
  page = 1,
  limit = 7,
  search = "",
  category = "",
  status = "",
}) => {
  try {
    const filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } },
        { brand: { $regex: search, $options: "i" } },
      ];
    }

    if (category && category !== "All Categories") {
      filter.name = category;
    }

    if (status && status !== "All Status") {
      const statusArray = status.split(",").map((s) => s.trim());
      if (statusArray.length === 1) {
        filter.status = statusArray[0];
      } else {
        filter.status = { $in: statusArray };
      }
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const assets = await Asset.find(filter).skip(skip).limit(limitNum);
    const totalItems = await Asset.countDocuments(filter);

    return {
      assets,
      totalItems,
      currentPage: pageNum,
      totalPages: Math.ceil(totalItems / limitNum),
    };
  } catch (error) {
    throw new AppError("An unexpected error occurred while fetching assets", 500);
  }
};

export const deleteAssetService = async (id) => {
  try {
    const asset = await Asset.findByIdAndDelete(id);
    if (!asset) {
      throw new AppError("Asset not found", 404);
    }
    return asset;
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError("An unexpected error occurred while deleting the asset", 500);
  }
};

export const editAssetService = async (id, data) => {
  try {
    const asset = await Asset.findByIdAndUpdate(id, data, { new: true });
    if (!asset) {
      throw new AppError("Asset not found", 404);
    }
    return asset;
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError("An unexpected error occurred while updating the asset", 500);
  }
};

export const approveAssetService = async (id) => {
  try {
    const asset = await Asset.findById(id);

    if (!asset) {
      throw new AppError("Asset not found", 404);
    }

    if (asset.status !== "Pending") {
      throw new AppError("Asset is not in pending status", 400);
    }

    if (!asset.assignedTo) {
      throw new AppError("Cannot approve an asset without an assigned employee.", 400);
    }

    asset.status = "Assigned";
    await asset.save();
    return asset;
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError("An unexpected error occurred while approving the asset", 500);
  }
};

export const rejectAssetService = async (id) => {
  try {
    const asset = await Asset.findById(id);

    if (!asset) {
      throw new AppError("Asset not found", 404);
    }

    if (asset.status !== "Pending") {
      throw new AppError("Asset is not in pending status", 400);
    }

    if (asset.assignedTo) {
      asset.rejectionHistory.push({
        userId: asset.assignedTo,
        rejectedAt: new Date(),
      });
    }

    asset.status = "Available";
    asset.assignedTo = null;

    await asset.save();
    return asset;
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError("An unexpected error occurred while rejecting the asset", 500);
  }
};

export const getMyAssetsService = async (userId, page = 1, limit = 5) => {
  try {
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const filter = {
      $or: [{ assignedTo: userId }, { "rejectionHistory.userId": userId }],
    };

    const assets = await Asset.find(filter).skip(skip).limit(limitNum);
    const totalItems = await Asset.countDocuments(filter);

    return {
      assets,
      totalItems,
      currentPage: pageNum,
      totalPages: Math.ceil(totalItems / limitNum),
    };
  } catch (error) {
    throw new AppError("An unexpected error occurred while fetching user assets", 500);
  }
};