"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StoryDAO = void 0;
const tweeter_shared_1 = require("tweeter-shared");
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
const client_dynamodb_1 = require("@aws-sdk/client-dynamodb");
class StoryDAO {
    tableName = "tweeter_story";
    client = lib_dynamodb_1.DynamoDBDocumentClient.from(new client_dynamodb_1.DynamoDBClient({ region: "us-east-2" }));
    async getMoreStoryItems(userAlias, pageSize, lastItem) {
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
            const output = await this.client.send(new lib_dynamodb_1.QueryCommand(params));
            const statuses = [];
            for (const item of output.Items ?? []) {
                const user = new tweeter_shared_1.User(item.first_name, item.last_name, item.user_alias, item.image_url);
                const status = new tweeter_shared_1.Status(item.post, user, item.timestamp);
                statuses.push(status);
            }
            const hasMorePages = output.LastEvaluatedKey !== undefined;
            return [statuses, hasMorePages];
        }
        catch (error) {
            throw Error("Getting more storyItems failed with: " + error);
        }
    }
    async createStatus(newStatus) {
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
            await this.client.send(new lib_dynamodb_1.PutCommand(params));
        }
        catch (error) {
            throw Error("Adding new Status failed with: " + error);
        }
    }
}
exports.StoryDAO = StoryDAO;
