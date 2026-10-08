export type Business = {
    name: string,
    location: string,
    photoPath: string
};

export type Reward={
    id: string;
    name: string;
    description?: string;
    tier?: TierReference;
    cost: number;
}

export type Tier = {
    id: string,
    name: string,
    points: number,
    exclusiveRewards?: RewardReference[]
}

export type TierReference = {
    id: string, 
    name: string,
}

export type RewardReference ={
    name: string
}