import { eq, like, sql } from "drizzle-orm";
import { business, businessTier, reward } from "../../../db/barrel.js";
import { db } from "../../../db/dbConfig.js";

export async function searchProgram(query: string){
    return await db
        .select({
            id: business.id,
            name: business.business_name,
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
    //take in member id and search if member is subscribed to program, if so get member info

    const [businessInfo] = await db
        .select({
            id: business.id,
            name: business.business_name,
            location: business.location,
            tiersActivated: business.tiers_activated
        })
        .from(business)
        .where(eq(business.id, id))
        .limit(1);

    if(!businessInfo){
        return null;
    }

    const rewards = await db
        .select({
            id: reward.id,
            name: reward.name,
            cost: reward.cost,
            tier: reward.tier,
        })
        .from(reward)
        .where(eq(reward.business_id, id));

    let tiers = null;

    if(businessInfo.tiersActivated){
        tiers = await db
            .select({
                id: businessTier.id,
                name: businessTier.tier_name,
            })
            .from(businessTier)
            .where(eq(businessTier.business_id, id));
    }

    return{
        ...businessInfo,
        rewards,
        tiers
    }
   
}