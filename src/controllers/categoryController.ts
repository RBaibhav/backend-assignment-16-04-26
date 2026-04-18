import type { Response, NextFunction } from "express";
import type { AuthRequest } from "../types/index.js";
import Category from "../models/category.js";

export const createCategory = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const category = await Category.create({
      ...req.body,
      userId: req.user!.id,
    });
    res.status(201).json(category);
  } catch (err) {
    next(err);
  }
};

export const getCategories = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const categories = await Category.find({userId: req.user!.id});
    res.json(categories);
  } catch (err) {
    next(err);
  }
};

export const updateCategory = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      res.status(404).json({
        message: "Category not found",
      });
      return;
    }

    if (category.userId !== req.user!.id) {
      res.status(403).json({
        message: "Forbidden",
      });
      return;
    }

    const updatedCategory = await Category.findByIdAndUpdate(req.params.id, req.body, { 
      new: true 
    });
    

    res.status(200).json(updatedCategory);
  } catch (err) {
    next(err);
  }
}

export const deleteCategory = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) : Promise<void> => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      res.status(404).json({
        message: "Category not found",
      });
      return;
    }
    
    if (category.userId !== req.user!.id) {
      res.status(403).json({
        message: "Forbidden",
      });
      return;
    }
    await Category.findByIdAndDelete(req.params.id);
    res.json({
      message: "Category deleted successfully",
    })

  } catch (err) {
    next(err);
  }
}