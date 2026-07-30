import type { Request, Response } from "express";

import { CategoryService } from "./category.service.js";

const categoryService = new CategoryService();

export const createCategory = async (request: Request, response: Response) => {
  const category = await categoryService.create(request.auth.userId, request.body);

  response.status(201).json({ data: { category } });
};

export const listCategories = async (request: Request, response: Response) => {
  const categories = await categoryService.list(request.auth.userId);

  response.status(200).json({ data: { categories } });
};

export const updateCategory = async (request: Request, response: Response) => {
  const { id } = request.params as { id: string };
  const category = await categoryService.update(request.auth.userId, id, request.body);

  response.status(200).json({ data: { category } });
};

export const deleteCategory = async (request: Request, response: Response) => {
  const { id } = request.params as { id: string };
  await categoryService.delete(request.auth.userId, id);

  response.status(204).send();
};
