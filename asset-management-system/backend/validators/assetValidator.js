import { body, validationResult } from "express-validator";
export const validateCreateAsset = [
    body("assetId")
        .notEmpty()
        .withMessage("Asset ID is required"),
    body("name")
        .isIn(["Laptop", "Mouse", "Headset"])
        .withMessage("Invalid asset name"),
    body("category")
        .notEmpty()
        .withMessage("Category is required"),
    body("brand")
        .notEmpty()
        .withMessage("Brand is required"),
    body("status")
        .optional()
        .isIn([
            "Available",
            "Assigned",
            "Maintenance",
            "Retired"
        ])
        .withMessage("Invalid status"),

    (req,res,next)=>{
        const errors = validationResult(req);
        if(!errors.isEmpty()){
            return res.status(400).json({
                errors: errors.array()
            });
        }
        next();
    }
];