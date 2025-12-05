import express from "express";
import {
  getuser,
  signin,
  signup,
  update,
} from "../controllers/userControllers";
import { checkToken } from "../middleware/middleware";
const router = express.Router();

router.post("/signup", signup);
router.post("/signin", signin);
router.post("/update", checkToken, update);
router.get("/getuser", checkToken, getuser);

export default router;
