import { Status, User } from "tweeter-shared";
import { FeedDAOInterface } from "../interface/FeedDAOInterface";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { DynamoDBDocumentClient, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { BaseStatusDAO } from "./BaseStatusDAO";

export class FeedDAO extends BaseStatusDAO implements FeedDAOInterface
{

    constructor() {
        super("tweeter_feed", "receiver_alias");
    }

    async getMoreFeedItems(userAlias: string, pageSize: number, lastItem: Status | null): Promise<[Status[], boolean]> {
        return await this.getMoreItems(userAlias, pageSize, lastItem);

    }
    async addFeedItem(followerAlias: string, newStatus: Status): Promise<void> {
        const params = {
            TableName: this.tableName,
            Item: {
                receiver_alias: followerAlias,
                timestamp: newStatus.timestamp,
                author_alias: newStatus.user.alias,
                first_name: newStatus.user.firstName,
                last_name: newStatus.user.lastName,
                image_url: newStatus.user.imageUrl,
                post: newStatus.post
            },
            ConditionExpression: "attribute_not_exists(receiver_alias)"
        };
        try {
            await this.client.send(new PutCommand(params));
        }catch (error) {
            throw Error("Adding new feedItem failed with: " + error);
        }
    }
    
}