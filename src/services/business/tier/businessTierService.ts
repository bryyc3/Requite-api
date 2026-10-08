import { business,businessTier,reward }  from "../../../db/barrel.js";
import { db } from "../../../db/dbConfig.js";
import { and, asc, eq } from "drizzle-orm";
import type { Reward, Tier } from "../../../types/business.types.js";

export async function getTierInfo(businessID: string){
    const [tiersActivated] = await db
        .select({
            activated: business.tiers_activated
        })
        .from(business)
        .where(eq(business.id, businessID))
        .limit(1);

    if(tiersActivated?.activated){
        const rows = await db
            .select({
                tierId: businessTier.id,
                tierName: businessTier.tier_name,
                tierPoints: businessTier.points_required,

                reward: {
                    name: reward.name,
                }
            })
            .from(businessTier)
            .leftJoin(
                reward,
                eq(reward.tier, businessTier.id)
            )
            .where(eq(businessTier.business_id, businessID))
            .orderBy(asc(businessTier.points_required));

        if(rows.length == 0){
            return{
                activated: tiersActivated.activated,
                tiers: [{
                    name: "",
                    points: 0,
                    exclusiveRewards: []
                }]
            };
        }

        const allTiers: Tier[] = Object.values(
            rows.reduce((tiers, row) => {
                if (!tiers[row.tierId]) {
                    tiers[row.tierId] = {
                        id: row.tierId,
                        name: row.tierName,
                        points: row.tierPoints,
                        exclusiveRewards: []
                    };
                }
        
                if (row.reward) {
                    tiers[row.tierId]!.exclusiveRewards!.push(row.reward);
                }
        
                return tiers;
            }, {} as Record<string, Tier>)
        );

        return{
            activated: tiersActivated.activated,
            tiers: allTiers
        }; 
    } else {
        return{
            activated: tiersActivated!.activated,
            tiers: [{
                name: "",
                points: 0,
                exclusiveRewards: []
            }]
        }
    }
}

export async function updateTierActivation(businessId: string, activationStatus: boolean){
    await db
    .update(business)
    .set({
        tiers_activated: activationStatus
    })
    .where(eq(business.id, businessId))

    if(!activationStatus){
        await db
        .delete(businessTier)
        .where(eq(businessTier.business_id, businessId))
    } 

    return{
        activated: activationStatus,
        tiers: [{
            name: "",
            points: 0,
            exclusiveRewards: []
        }]
    }
}

export async function createTier(businessId: string, tierInfo: Tier){
    const [matchingTier] = await db
        .select({
            normalized_name: businessTier.normalized_name
        })
        .from(businessTier)
        .where(and(
                eq(businessTier.business_id, businessId),
                eq(businessTier.normalized_name, tierInfo.name.trim())
        ))

        if(matchingTier){
            throw new Error("Theres already a tier with this name");
        };

    await db
        .insert(businessTier)
        .values({
            id: tierInfo.id,
            tier_name: tierInfo.name,
            points_required: tierInfo.points,
            business_id: businessId,
            normalized_name: tierInfo.name.trim()
        })
    return{
        tierInfo
    }
};

export async function alterTier(businessId: string, tierInfo: Tier){
    const [matchingTier] = await db
    .select({
        normalized_name: businessTier.normalized_name
    })
    .from(businessTier)
    .where(and(
            eq(businessTier.business_id, businessId),
            eq(businessTier.normalized_name, tierInfo.name.trim())
    ))

    if(matchingTier){
        throw new Error("Theres already a tier with this name");
    };
    
    await db
    .update(businessTier)
    .set({
        tier_name: tierInfo.name,
        points_required: tierInfo.points,
    })
    .where(and(
        eq(businessTier.business_id, businessId),
        eq(businessTier.id, tierInfo.id))
    );

    return{
        tierInfo
    }
}

export async function removeTier(businessId: string, tierId: string){
    await db
    .delete(businessTier)
    .where(and(
            eq(businessTier.business_id, businessId),
            eq(businessTier.id, tierId))
    );

    await db
    .update(reward)
    .set({tier: null})
    .where(eq(reward.tier, tierId))
    
}