import { Router } from "express";
import * as c from "../controllers/opportunityController";
import { rateLimit } from "../middleware/errors";

const router = Router();
router.get("/health", c.health);
router.get("/categories", c.categories);
router.get("/deadlines", c.deadlines);
router.get("/opportunities", c.list);
router.get("/opportunities/featured", c.featured); // must stay above /:id
router.get("/opportunities/:id", c.detail);
router.post("/compare", c.compareItems);
router.post("/recommendations", rateLimit(20, 60_000), c.recommendations);
export default router;
