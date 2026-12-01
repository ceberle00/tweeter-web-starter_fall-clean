"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FeedDAO = void 0;
const tweeter_shared_1 = require("tweeter-shared");
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
const lib_dynamodb_2 = require("@aws-sdk/lib-dynamodb");
const client_dynamodb_1 = require("@aws-sdk/client-dynamodb");
class FeedDAO {
    tableName = "tweeter_feed";
    client = lib_dynamodb_2.DynamoDBDocumentClient.from(new client_dynamodb_1.DynamoDBClient({ region: "us-east-2" }));
    async getMoreFeedItems(userAlias, pageSize, lastItem) {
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
            const output = await this.client.send(new lib_dynamodb_2.QueryCommand(params));
            const statuses = [];
            for (const item of output.Items ?? []) {
                const user = new tweeter_shared_1.User(item.first_name, item.last_name, item.author_alias, item.image_url);
                const status = new tweeter_shared_1.Status(item.post, user, item.timestamp);
                statuses.push(status);
            }
            const hasMorePages = output.LastEvaluatedKey !== undefined;
            return [statuses, hasMorePages];
        }
        catch (error) {
            throw Error("Getting more feedItems failed with: " + error);
        }
    }
    async addFeedItem(followerAlias, newStatus) {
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
            await this.client.send(new lib_dynamodb_1.PutCommand(params));
        }
        catch (error) {
            throw Error("Adding new feedItem failed with: " + error);
        }
    }
}
exports.FeedDAO = FeedDAO;
