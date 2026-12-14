import { Router } from "express";
import {
  getServiceDetail,
  listCategories,
  listServices,
  listServicesByCategory,
  searchServicesHandler,
} from "../controllers/serviceController";

const router = Router();

router.get("/categories", listCategories);
router.get("/services/search", searchServicesHandler);
router.get("/services/category/:category", listServicesByCategory);
router.get("/services", listServices);
router.get("/services/:id", getServiceDetail);

export default router;
