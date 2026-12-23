import { Router } from "express";
import { auth } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/authorize.middleware.js";
import EventsController from "../controllers/events.controller.js";

const router = Router();

router.get("/", (req, res) => EventsController.getAll(req, res));

router.get("/:id", (req, res) => EventsController.getById(req, res));

router.post(
    "/",
    auth,
    authorize("organizer", "admin"),
    (req, res) => EventsController.create(req, res)
);

router.put(
    "/:id",
    auth,
    authorize("organizer", "admin"),
    (req, res) => EventsController.update(req, res)
);

router.patch(
    "/:id/status",
    auth,
    authorize("organizer", "admin"),
    (req, res) => EventsController.updateStatus(req, res)
);

export default router;