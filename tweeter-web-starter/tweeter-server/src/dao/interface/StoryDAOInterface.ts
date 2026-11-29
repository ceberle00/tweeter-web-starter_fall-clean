import { Status } from "tweeter-shared";

export interface StoryDAOInterface {
    getMoreStoryItems(userAlias: string, pageSize: number, lastItem: Status | null) : Promise<[Status[], boolean]>; //maybe change for later, not sure about objects
    addStoryItem(followerAlias : string, newStatus: Status) : Promise<void>;
}