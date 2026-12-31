import { Router } from "express";
import * as docs from "../controllers/docController.js";

const router = Router();

router.param("id", docs.loadDoc);

router.get("/users", docs.getUsers);
router.get("/docs", docs.listDocs);
router.post("/docs", docs.createDoc);
router.post("/import", docs.importDoc);
router.get("/docs/:id", docs.getDoc);
router.put("/docs/:id", docs.updateDoc);
router.post("/docs/:id/share", docs.shareDoc);

export default router;
