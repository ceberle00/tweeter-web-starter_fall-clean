import { Status } from "tweeter-shared";
import { FeedDAOInterface } from "../interface/FeedDAOInterface";

export class FeedDAO implements FeedDAOInterface {
    getMoreFeedItems(userAlias: string, pageSize: number, lastItem: Status | null): Promise<[Status[], boolean]> {
        throw new Error("Method not implemented.");
    }
    addFeedItem(followerAlias: string, newStatus: Status): Promise<void> {
        throw new Error("Method not implemented.");
    }
    
}