import { Router } from "express";
import { getProgram, programSearch } from "../controllers/member/program/programController.js";

const router = Router()


router.get("/program-search", programSearch);
router.get("/program-info/:businessId", getProgram);


export default router;
