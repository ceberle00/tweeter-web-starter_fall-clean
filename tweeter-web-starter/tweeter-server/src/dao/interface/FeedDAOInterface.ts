import { Status } from "tweeter-shared";

export interface FeedDAOInterface {
    getMoreFeedItems(userAlias: string, pageSize: number, lastItem: Status | null) : Promise<[Status[], boolean]>; //maybe change for later, not sure about objects
    addFeedItem(followerAlias : string, newStatus: Status) : Promise<void>;
    addFeedItems(followerAliases: string[], newStatus: Status): Promise<void>;

}