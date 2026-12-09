"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BaseStatusDAO = void 0;
const client_dynamodb_1 = require("@aws-sdk/client-dynamodb");
const tweeter_shared_1 = require("tweeter-shared");
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
class BaseStatusDAO {
    tableName;
    partitionKey;
    client = lib_dynamodb_1.DynamoDBDocumentClient.from(new client_dynamodb_1.DynamoDBClient({ region: "us-east-2" }));
    constructor(tableName, partitionKey) {
        this.tableName = tableName;
        this.partitionKey = partitionKey;
    }
    async getMoreItems(userAlias, pageSize, lastItem) {
        const params = {
            TableName: this.tableName,
            KeyConditionExpression: `${this.partitionKey} = :alias`,
            ExpressionAttributeValues: {
                ":alias": userAlias
            },
            ScanIndexForward: false,
            Limit: pageSize,
            ExclusiveStartKey: lastItem === null
                ? undefined
                : {
                    [this.partitionKey]: userAlias,
                    timestamp: lastItem.timestamp
                }
        };
        try {
            const output = await this.client.send(new lib_dynamodb_1.QueryCommand(params));
            const statuses = [];
            for (const item of output.Items ?? []) {
                const user = new tweeter_shared_1.User(item.first_name, item.last_name, item.author_alias ?? item.user_alias, item.image_url);
                const status = new tweeter_shared_1.Status(item.post, user, item.timestamp);
                statuses.push(status);
            }
            const hasMorePages = output.LastEvaluatedKey !== undefined;
            return [statuses, hasMorePages];
        }
        catch (error) {
            throw Error("Getting more items from" + this.tableName + " failed with: " + error);
        }
    }
}
exports.BaseStatusDAO = BaseStatusDAO;
