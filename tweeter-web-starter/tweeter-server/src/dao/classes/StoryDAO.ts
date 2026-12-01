import { Status, User } from "tweeter-shared";
import { StoryDAOInterface } from "../interface/StoryDAOInterface";
import { DynamoDBDocumentClient, QueryCommand, PutCommand } from "@aws-sdk/lib-dynamodb";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { BaseStatusDAO } from "./BaseStatusDAO";

export class StoryDAO extends BaseStatusDAO implements StoryDAOInterface
{
    constructor()
    {
        super("tweeter_story", "user_alias");
    }

    async getMoreStoryItems(userAlias: string, pageSize: number, lastItem: Status | null): Promise<[Status[], boolean]> {
        return await this.getMoreItems(userAlias, pageSize, lastItem);
    }
    async createStatus(newStatus: Status): Promise<void> {
        const params = {
            TableName: this.tableName,
            Item: {
                user_alias: newStatus.user.alias,
                timestamp: newStatus.timestamp,
                first_name: newStatus.user.firstName,
                last_name: newStatus.user.lastName,
                image_url: newStatus.user.imageUrl,
                post: newStatus.post
            },
            ConditionExpression: "attribute_not_exists(user_alias)"
        };
        try {
            await this.client.send(new PutCommand(params));
        }catch (error) {
            throw Error("Adding new Status failed with: " + error);
        }
    }
    
}