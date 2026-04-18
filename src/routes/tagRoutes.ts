import { Router } from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { createTag, deleteTag, getTags, updateTag } from "../controllers/tagController.js";


const router = Router();

router.use(authMiddleware);

router.post("/", createTag);
router.get("/", getTags);
router.patch("/:id", updateTag);
router.delete("/:id", deleteTag);

export default router;