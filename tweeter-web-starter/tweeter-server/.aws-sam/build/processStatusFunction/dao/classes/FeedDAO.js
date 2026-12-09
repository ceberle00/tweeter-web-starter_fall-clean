"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FeedDAO = void 0;
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
const lib_dynamodb_2 = require("@aws-sdk/lib-dynamodb");
const BaseStatusDAO_1 = require("./BaseStatusDAO");
class FeedDAO extends BaseStatusDAO_1.BaseStatusDAO {
    constructor() {
        super("tweeter_feed", "receiver_alias");
    }
    async getMoreFeedItems(userAlias, pageSize, lastItem) {
        return await this.getMoreItems(userAlias, pageSize, lastItem);
    }
    async addFeedItem(followerAlias, newStatus) {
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
            await this.client.send(new lib_dynamodb_1.PutCommand(params));
        }
        catch (error) {
            throw Error("Adding new feedItem failed with: " + error);
        }
    }
    async addFeedItems(followerAliases, newStatus) {
        const batchSize = 25;
        const items = this.createPutFeedRequestItems(followerAliases, newStatus);
        for (let i = 0; i < items.length; i += batchSize) {
            const batch = items.slice(i, i + batchSize);
            console.log(`Writing batch of ${batch.length} items`);
            const params = {
                RequestItems: {
                    [this.tableName]: batch,
                },
            };
            try {
                const response = await this.client.send(new lib_dynamodb_2.BatchWriteCommand(params));
                await this.putUnprocessedItems(response, params);
            }
            catch (error) {
                throw new Error(`Error while batch writing status to feed with params: ${JSON.stringify(params)}: \n${error}`);
            }
        }
    }
    createPutFeedRequestItems(followerAliases, newStatus) {
        return followerAliases.map((follower) => this.createPutFeedRequest(follower, newStatus));
    }
    createPutFeedRequest(follower, newStatus) {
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
    async putUnprocessedItems(resp, params) {
        let delay = 10;
        let attempts = 0;
        while (resp.UnprocessedItems !== undefined &&
            Object.keys(resp.UnprocessedItems).length > 0) {
            attempts++;
            if (attempts > 1) {
                await new Promise((resolve) => setTimeout(resolve, delay));
                if (delay < 1000) {
                    delay += 100;
                }
            }
            console.log(`Attempt ${attempts}. Processing ${resp.UnprocessedItems[this.tableName]?.length ?? 0} unprocessed feed items.`);
            params.RequestItems = resp.UnprocessedItems;
            resp = await this.client.send(new lib_dynamodb_2.BatchWriteCommand(params));
        }
    }
}
exports.FeedDAO = FeedDAO;
