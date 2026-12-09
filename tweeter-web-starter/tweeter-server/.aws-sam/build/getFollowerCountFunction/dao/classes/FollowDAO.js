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
        return this.getFollows(userAlias, pageSize, lastItem, "followers");
    }
    async getPageOfFollowees(userAlias, pageSize, lastItem) {
        return this.getFollows(userAlias, pageSize, lastItem, "followees");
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
        const data = await this.getUserData(userAlias);
        return data.Item?.follower_count ?? 0;
    }
    async getFolloweeCount(userAlias) {
        const data = await this.getUserData(userAlias);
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
    async getPageOfFollowerAliases(userAlias, pageSize, lastFollowerAlias) {
        const params = {
            TableName: this.tableName,
            IndexName: this.indexName,
            KeyConditionExpression: "followee_alias = :alias",
            ExpressionAttributeValues: {
                ":alias": userAlias
            },
            Limit: pageSize,
            ExclusiveStartKey: lastFollowerAlias === null
                ? undefined
                : {
                    follower_alias: lastFollowerAlias,
                    followee_alias: userAlias
                }
        };
        try {
            const output = await this.client.send(new lib_dynamodb_1.QueryCommand(params));
            const aliases = [];
            for (const item of output.Items ?? []) {
                aliases.push(item.follower_alias);
            }
            const hasMorePages = output.LastEvaluatedKey !== undefined;
            return [aliases, hasMorePages];
        }
        catch (error) {
            throw Error(`Getting follower aliases failed with: ${error}`);
        }
    }
    //prevent duplication methods:
    async getUserDTO(alias) {
        const output = await this.getUserData(alias);
        if (!output.Item) {
            throw Error("User not found: " + alias);
        }
        const user = new tweeter_shared_1.User(output.Item.first_Name, output.Item.last_Name, output.Item.alias, output.Item.image_URL);
        return user.DTO;
    }
    async getUserData(userAlias) {
        const params = {
            TableName: "tweeter_user",
            Key: {
                alias: userAlias
            }
        };
        const data = await this.client.send(new lib_dynamodb_1.GetCommand(params));
        return data;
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
    async getFollows(userAlias, pageSize, lastItem, direction) {
        const isFollowers = direction === "followers";
        const params = {
            TableName: this.tableName,
            IndexName: isFollowers ? this.indexName : undefined,
            KeyConditionExpression: isFollowers
                ? "followee_alias = :alias"
                : "follower_alias = :alias",
            ExpressionAttributeValues: {
                ":alias": userAlias
            },
            Limit: pageSize,
            ExclusiveStartKey: lastItem === null
                ? undefined
                : {
                    follower_alias: isFollowers
                        ? lastItem.alias
                        : userAlias,
                    followee_alias: isFollowers
                        ? userAlias
                        : lastItem.alias
                }
        };
        try {
            const output = await this.client.send(new lib_dynamodb_1.QueryCommand(params));
            const users = [];
            for (const item of output.Items ?? []) {
                const alias = isFollowers
                    ? item.follower_alias
                    : item.followee_alias;
                const user = await this.getUserDTO(alias);
                users.push(user);
            }
            const hasMorePages = output.LastEvaluatedKey !== undefined;
            return [users, hasMorePages];
        }
        catch (error) {
            throw Error(`Getting ${direction} failed with: ${error}`);
        }
    }
}
exports.FollowDAO = FollowDAO;
