import type { AuthRequest } from "../types/index.js";
import type { Response, NextFunction } from "express";
import Tag from "../models/tags.js";

export const createTag = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const tag = await Tag.create({
      ...req.body,
      userId: req.user!.id,
    });
    res.status(201).json(tag);
  } catch (err) {
    next(err);
  }
};

export const getTags = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const tags = await Tag.find({ userId: req.user!.id });
    res.json(tags);
  } catch (err) {
    next(err);
  }
};

export const updateTag = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const tag = await Tag.findById(req.params.id);

    if (!tag) {
      res.status(404).json({
        message: "Tag not found",
      });
      return;
    }

    if (tag.userId !== req.user!.id) {
      res.status(403).json({
        message: "Forbidden",
      });
      return;
    }

    const updatedTag = await Tag.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });

    res.json(updatedTag);
  } catch (err) {
    next(err);
  }
};

export const deleteTag = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const tag = await Tag.findById(req.params.id);

    if (!tag) {
      res.status(404).json({
        message: "Category not found",
      });
      return;
    }

    if (tag.userId !== req.user!.id) {
      res.status(403).json({
        message: "Forbidden",
      });
      return;
    }

    await Tag.findByIdAndDelete(req.params.id);

    res.json({
      message: "Tag deleted successfully",
    });
  } catch (err) {
    next(err);
  }
};
