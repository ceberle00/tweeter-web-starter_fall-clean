import { Status, User } from "tweeter-shared";
import { FeedDAOInterface } from "../interface/FeedDAOInterface";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { DynamoDBDocumentClient, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";

export class FeedDAO implements FeedDAOInterface
{
    readonly tableName : string = "tweeter_feed";
    private readonly client = DynamoDBDocumentClient.from(new DynamoDBClient({ region: "us-east-2" }));

    async getMoreFeedItems(userAlias: string, pageSize: number, lastItem: Status | null): Promise<[Status[], boolean]> {
        const params = {
            TableName: this.tableName,
            KeyConditionExpression: "receiver_alias = :alias",
            ExpressionAttributeValues: {
                ":alias": userAlias
            },
            ScanIndexForward: false,
            Limit: pageSize,
            ExclusiveStartKey: lastItem === null
                ? undefined
                : {
                    receiver_alias: userAlias,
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
                    item.author_alias,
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
            throw Error("Getting more feedItems failed with: " + error);
        }

    }
    async addFeedItem(followerAlias: string, newStatus: Status): Promise<void> {
        //added user info to make getMoreFeedItems easier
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