import { NextFunction, Request, Response } from "express";
import {
  getAllServices,
  getCategories,
  getServiceById,
  getServicesByCategory,
  searchServices,
} from "../services/serviceService";

export function listServices(_req: Request, res: Response, next: NextFunction): void {
  try {
    const services = getAllServices();
    res.json({ success: true, count: services.length, data: services });
  } catch (error) {
    next(error);
  }
}

export function listCategories(_req: Request, res: Response, next: NextFunction): void {
  try {
    const categories = getCategories();
    res.json({ success: true, count: categories.length, data: categories });
  } catch (error) {
    next(error);
  }
}

export function searchServicesHandler(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    const queryParam = typeof req.query.query === "string" ? req.query.query : "";
    const results = searchServices(queryParam);
    res.json({
      success: true,
      query: queryParam,
      count: results.length,
      data: results,
    });
  } catch (error) {
    next(error);
  }
}

function getSingleParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }
  return value ?? "";
}

export function listServicesByCategory(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    const rawCategory = getSingleParam(req.params.category);
    const category = decodeURIComponent(rawCategory);
    const results = getServicesByCategory(category);
    res.json({
      success: true,
      category,
      count: results.length,
      data: results,
    });
  } catch (error) {
    next(error);
  }
}

export function getServiceDetail(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    const id = getSingleParam(req.params.id);
    const service = getServiceById(id);

    if (!service) {
      res.status(404).json({
        success: false,
        message: `Service '${id}' not found.`,
      });
      return;
    }

    res.json({ success: true, data: service });
  } catch (error) {
    next(error);
  }
}
