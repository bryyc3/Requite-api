import { type Request, type Response } from "express";
import { programInfo, searchProgram } from "../../../services/member/program/programService.js";

export async function programSearch(req: Request, res: Response){
    try{
        const query = req.query.query;

        if(typeof query !== "string" || query.trim().length < 2){
            return res.status(400)
        }

        const [programs] = await searchProgram(query);

        res.status(200).json([programs])
    } catch(error){
        console.log(error)
        if(error instanceof Error){
            return res.status(400).json({
                success: false,
                message: error.message
            })
        }

        return res.status(400).json({
            success: false,
            message: "Something went wrong, please try again"
        })
        
    }
}

export async function getProgram(req: Request<{businessId: string}>, res: Response){
    try{
        const { businessId } = req.params;

        const businessInfo = await programInfo(businessId);

        console.log(businessInfo)

        res.status(200).json(businessInfo)
    } catch (error){
        console.log(error)
        if(error instanceof Error){
            return res.status(400).json({
                success: false,
                message: error.message
            })
        }

        return res.status(400).json({
            success: false,
            message: "Something went wrong, please try again"
        })
        
    }
}