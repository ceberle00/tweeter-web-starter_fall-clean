import { Status, User } from "tweeter-shared";
import { StoryDAOInterface } from "../interface/StoryDAOInterface";
import { DynamoDBDocumentClient, QueryCommand, PutCommand } from "@aws-sdk/lib-dynamodb";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";

export class StoryDAO implements StoryDAOInterface
{
    readonly tableName : string = "tweeter_story";
    private readonly client = DynamoDBDocumentClient.from(new DynamoDBClient({ region: "us-east-2" }));

    async getMoreStoryItems(userAlias: string, pageSize: number, lastItem: Status | null): Promise<[Status[], boolean]> {
        const params = {
            TableName: this.tableName,
            KeyConditionExpression: "user_alias = :alias",
            ExpressionAttributeValues: {
                ":alias": userAlias
            },
            ScanIndexForward: false,
            Limit: pageSize,
            ExclusiveStartKey: lastItem === null
                ? undefined
                : {
                    user_alias: userAlias,
                    timestamp: lastItem.timestamp
                }
        };
        try {
            const output = await this.client.send(new QueryCommand(params));
            const statuses: Status[] = [];

            for (const item of output.Items ?? []) {
                const user = new User(
                    item.first_name,
                    item.last_name,
                    item.user_alias,
                    item.image_url
                );
                const status = new Status(
                    item.post,
                    user,
                    item.timestamp
                );
                statuses.push(status);
            }
            const hasMorePages = output.LastEvaluatedKey !== undefined;
            return [statuses, hasMorePages]
        }
        catch(error) {
            throw Error("Getting more storyItems failed with: " + error);
        }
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