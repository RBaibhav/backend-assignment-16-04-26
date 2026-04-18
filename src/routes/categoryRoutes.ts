import { Router } from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { createCategory, deleteCategory, getCategories, updateCategory } from "../controllers/categoryController.js";


const router = Router();

router.use(authMiddleware);

router.post("/", createCategory);
router.get("/", getCategories);
router.patch("/:id", updateCategory);
router.delete("/:id", deleteCategory);

export default router;