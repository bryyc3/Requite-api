import { eq, like, sql } from "drizzle-orm";
import { business, reward } from "../../../db/barrel.js";
import { db } from "../../../db/dbConfig.js";

export async function searchProgram(query: string){
    return await db
        .select({
            id: business.id,
            business_name: business.business_name,
            location: business.location
            //picture
        })
        .from(business)
        .where(
            like(business.business_name, `%${query}%`)
        )
        
        .limit(20);
}

export async function programInfo(id: string){
    return await db.query.business.findFirst({
        where: eq(business.id, id),
        columns:{
            id: true,
            business_name: true,
            location: true,
        }, 
        with: {
            reward: {
                columns:{
                    id: true,
                    name: true,
                    cost: true,
                    tier: true,

                }
            }
        }
    })
}