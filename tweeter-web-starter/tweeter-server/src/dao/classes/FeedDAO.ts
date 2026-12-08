import { Status } from "tweeter-shared";
import { FeedDAOInterface } from "../interface/FeedDAOInterface";
import { BatchWriteCommandInput, BatchWriteCommandOutput, PutCommand } from "@aws-sdk/lib-dynamodb";
import { DynamoDBDocumentClient, QueryCommand, BatchWriteCommand } from "@aws-sdk/lib-dynamodb";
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
    async addFeedItems(followerAliases: string[], newStatus: Status): Promise<void> {

        const batchSize = 25;

        const items = this.createPutFeedRequestItems(followerAliases, newStatus);
        for (let i = 0; i < items.length; i+= batchSize) {
            const batch = items.slice(i, i + batchSize);
            console.log(`Writing batch of ${batch.length} items`);
            const params = {
                RequestItems: {
                    [this.tableName]: batch,
                },
            };
            try {
                const response = await this.client.send(
                    new BatchWriteCommand(params)
                );
                await this.putUnprocessedItems(response, params);
            } catch (error) {
                throw new Error(
                `Error while batch writing status to feed with params: ${JSON.stringify(params)}: \n${error}`,
            );
            }
        }
    }

    private createPutFeedRequestItems(followerAliases: string[], newStatus: Status) {
        return followerAliases.map((follower) =>
            this.createPutFeedRequest(follower, newStatus),
        );
    }
    private createPutFeedRequest(follower: string, newStatus: Status) {
        const authorAlias = newStatus.user.alias;
        const firstName = newStatus.user.firstName;
        const lastName = newStatus.user.lastName;
        const imageUrl = newStatus.user.imageUrl;
        const post = newStatus.post;
        const timestamp = newStatus.timestamp;

        return {
            PutRequest: {
                Item: {
                    receiver_alias: follower,
                    timestamp: timestamp,
                    author_alias: authorAlias,
                    first_name: firstName,
                    image_url: imageUrl,
                    last_name: lastName,
                    post: post
                }
            },
        };
    }
    private async putUnprocessedItems(
        resp: BatchWriteCommandOutput,
        params: BatchWriteCommandInput,
    ) {
        let delay = 10;
        let attempts = 0;

        while (
        resp.UnprocessedItems !== undefined &&
        Object.keys(resp.UnprocessedItems).length > 0
        ) {
        attempts++;

        if (attempts > 1) {
            await new Promise((resolve) => setTimeout(resolve, delay));

            if (delay < 1000) {
            delay += 100;
            }
        }

        console.log(
            `Attempt ${attempts}. Processing ${
                resp.UnprocessedItems[this.tableName]?.length ?? 0
            } unprocessed feed items.`,
        );

        params.RequestItems = resp.UnprocessedItems;
        resp = await this.client.send(new BatchWriteCommand(params));
        }
    }
}