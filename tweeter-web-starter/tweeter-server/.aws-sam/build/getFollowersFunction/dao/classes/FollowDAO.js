"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FollowDAO = void 0;
const tweeter_shared_1 = require("tweeter-shared");
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
const lib_dynamodb_2 = require("@aws-sdk/lib-dynamodb");
const client_dynamodb_1 = require("@aws-sdk/client-dynamodb");
class FollowDAO {
    tableName = "tweeter_follow";
    indexName = "follow_index";
    client = lib_dynamodb_2.DynamoDBDocumentClient.from(new client_dynamodb_1.DynamoDBClient({ region: "us-east-2" }));
    async getPageOfFollowers(userAlias, pageSize, lastItem) {
        const params = {
            TableName: this.tableName,
            IndexName: "follow_index",
            KeyConditionExpression: "followee_alias = :alias",
            ExpressionAttributeValues: {
                ":alias": userAlias
            },
            Limit: pageSize,
            ExclusiveStartKey: lastItem === null
                ? undefined
                : {
                    follower_alias: lastItem.alias,
                    followee_alias: userAlias
                }
        };
        try {
            const output = await this.client.send(new lib_dynamodb_1.QueryCommand(params));
            const followers = [];
            for (const item of output.Items ?? []) {
                const user = await this.getUserDTO(item.follower_alias);
                followers.push(user);
            }
            const hasMorePages = output.LastEvaluatedKey !== undefined;
            return [followers, hasMorePages];
        }
        catch (error) {
            throw Error("Getting followers failed with: " + error);
        }
    }
    async getPageOfFollowees(userAlias, pageSize, lastItem) {
        const params = {
            TableName: this.tableName,
            KeyConditionExpression: "follower_alias = :alias",
            ExpressionAttributeValues: {
                ":alias": userAlias
            },
            Limit: pageSize,
            ExclusiveStartKey: lastItem === null
                ? undefined
                : {
                    follower_alias: userAlias,
                    followee_alias: lastItem.alias
                }
        };
        try {
            const output = await this.client.send(new lib_dynamodb_1.QueryCommand(params));
            const followees = [];
            for (const item of output.Items ?? []) {
                const user = await this.getUserDTO(item.followee_alias);
                followees.push(user);
            }
            const hasMorePages = output.LastEvaluatedKey !== undefined;
            return [followees, hasMorePages];
        }
        catch (error) {
            throw Error("Getting followees failed with: " + error);
        }
    }
    async isFollower(userAlias, userToCheckAlias) {
        const command = new lib_dynamodb_1.GetCommand({
            TableName: this.tableName,
            Key: {
                follower_alias: userAlias,
                followee_alias: userToCheckAlias,
            },
        });
        try {
            const response = await this.client.send(command);
            return response.Item !== undefined;
        }
        catch (error) {
            throw Error("Checking follow status returned with: " + error);
        }
    }
    async getFollowerCount(userAlias) {
        const params = {
            TableName: "tweeter_user",
            Key: {
                alias: userAlias
            }
        };
        const data = await this.client.send(new lib_dynamodb_1.GetCommand(params));
        return data.Item?.follower_count ?? 0;
    }
    async getFolloweeCount(userAlias) {
        const params = {
            TableName: "tweeter_user",
            Key: {
                alias: userAlias
            }
        };
        const data = await this.client.send(new lib_dynamodb_1.GetCommand(params));
        return data.Item?.followee_count ?? 0;
    }
    async follow(followerAlias, userToFollow) {
        const command = new lib_dynamodb_1.PutCommand({
            TableName: this.tableName,
            Item: {
                follower_alias: followerAlias,
                followee_alias: userToFollow,
            },
            ConditionExpression: "attribute_not_exists(follower_alias)"
        });
        await this.client.send(command);
        await this.updateFollowCount(followerAlias, "followee_count", 1);
        await this.updateFollowCount(userToFollow, "follower_count", 1);
    }
    async unfollow(followerAlias, userToUnfollow) {
        const params = {
            TableName: this.tableName,
            Key: {
                follower_alias: followerAlias,
                followee_alias: userToUnfollow
            },
            ConditionExpression: "attribute_exists(follower_alias)"
        };
        await this.client.send(new lib_dynamodb_1.DeleteCommand(params));
        await this.updateFollowCount(followerAlias, "followee_count", -1);
        await this.updateFollowCount(userToUnfollow, "follower_count", -1);
    }
    async updateFollowCount(alias, attribute, change) {
        const params = {
            TableName: "tweeter_user",
            Key: {
                alias: alias
            },
            UpdateExpression: "ADD #count :change",
            ExpressionAttributeNames: {
                "#count": attribute
            },
            ExpressionAttributeValues: {
                ":change": change
            },
            ConditionExpression: "attribute_exists(alias)"
        };
        await this.client.send(new lib_dynamodb_1.UpdateCommand(params));
    }
    async getUserDTO(alias) {
        const params = {
            TableName: "tweeter_user",
            Key: {
                alias: alias
            }
        };
        const output = await this.client.send(new lib_dynamodb_1.GetCommand(params));
        if (!output.Item) {
            throw Error("User not found: " + alias);
        }
        const user = new tweeter_shared_1.User(output.Item.first_Name, output.Item.last_Name, output.Item.alias, output.Item.image_URL);
        return user.DTO;
    }
}
exports.FollowDAO = FollowDAO;
