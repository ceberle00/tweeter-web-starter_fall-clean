import { Status } from "tweeter-shared";
import { StoryDAOInterface } from "../interface/StoryDAOInterface";

export class StoryDAO implements StoryDAOInterface {
    getMoreStoryItems(userAlias: string, pageSize: number, lastItem: Status | null): Promise<[Status[], boolean]> {
        throw new Error("Method not implemented.");
    }
    createStatus(newStatus: Status): Promise<void> {
        throw new Error("Method not implemented.");
    }
    
}