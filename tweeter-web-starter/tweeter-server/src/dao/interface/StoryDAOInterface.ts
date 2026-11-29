import { Status } from "tweeter-shared";

export interface StoryDAOInterface {
    getMoreStoryItems(userAlias: string, pageSize: number, lastItem: Status | null) : Promise<[Status[], boolean]>; //maybe change for later, not sure about objects
    createStatus(newStatus: Status) : Promise<void>;
}