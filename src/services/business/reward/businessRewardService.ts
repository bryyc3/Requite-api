import { business, businessTier, reward }  from "../../../db/barrel.js";
import { db } from "../../../db/dbConfig.js";
import { and, asc, eq } from "drizzle-orm";
import { getTierInfo } from "../tier/businessTierService.js";
import type { Reward, TierReference } from "../../../types/business.types.js";

export async function getRewards(businessId: string){
    const businessRewards = await db
        .select({
            id: reward.id,
            name: reward.name,
            description: reward.description,
            cost: reward.cost,
            tier: {
                id: businessTier.id,
                name: businessTier.tier_name
            }
        })
        .from(reward)
        .leftJoin(
            businessTier,
            eq(reward.tier, businessTier.id)
        )
        .where(eq(reward.business_id, businessId));

    if(!businessRewards){
        return{
            rewards: []
        }
    }

    return businessRewards
}

export async function getTiers(businessId: string){
    const [tiersActivated] = await db
        .select({
            activated: business.tiers_activated
        })
        .from(business)
        .where(eq(business.id, businessId))
        .limit(1);

    if(tiersActivated?.activated){
        const allTiers: TierReference[] = await db
        .select({
            id: businessTier.id,
            name: businessTier.tier_name,
        })
        .from(businessTier)
        .where(eq(businessTier.business_id, businessId))
        .orderBy(asc(businessTier.points_required))

        return allTiers
    }
}

export async function storeReward(businessId: string, rewardInfo: Reward){
    const [matchingReward] = await db
        .select({
            normalized_name: reward.normalized_name
        })
        .from(reward)
        .where(and(
                eq(reward.business_id, businessId),
                eq(reward.normalized_name, rewardInfo.name.trim())
        ))
        if(matchingReward){
            throw new Error("Cannot create another reward with the same name");
        }

    await db
        .insert(reward)
        .values({
            id: rewardInfo.id,
            name: rewardInfo.name,
            normalized_name: rewardInfo.name.trim(),
            cost: rewardInfo.cost,
            description: rewardInfo.description,
            business_id: businessId
        });

    return {
        rewardInfo
    }
}

export async function alterReward(businessId: string, rewardInfo: Reward){
    const [matchingReward] = await db
        .select({
            normalized_name: reward.normalized_name,
            id: reward.id
        })
        .from(reward)
        .where(and(
                eq(reward.business_id, businessId),
                eq(reward.normalized_name, rewardInfo.name.trim())
        ))
        if(matchingReward && (rewardInfo.id !== matchingReward.id)){
            throw new Error("Cannot create another reward with the same name");
        }
   await db
    .update(reward)
    .set({
        name: rewardInfo.name,
        description: rewardInfo.description,
        cost: rewardInfo.cost,
        tier: rewardInfo.tier?.id
    })
    .where(and(
        eq(reward.business_id, businessId),
        eq(reward.id, rewardInfo.id))
    );

    return{
        rewardInfo
    }
}

export async function removeReward(businessId: string, rewardId: string){
    const createdReward = await db
        .select({rewardName: reward.name})
        .from(reward)
        .where(eq(reward.business_id, businessId))
        .limit(2);
    
    if(createdReward.length == 1){
        throw new Error("At least one reward must be created");
    }
    
    await db
    .delete(reward)
    .where(and(
            eq(reward.business_id, businessId),
            eq(reward.id, rewardId))
    )
}