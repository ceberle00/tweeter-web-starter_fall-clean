import { User, UserDTO } from "tweeter-shared";
import { FollowDAOInterface } from "../interface/FollowDAOInterface";
import { PutCommand, GetCommand, QueryCommand, DeleteCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";

export class FollowDAO implements FollowDAOInterface {
    readonly tableName: string = "tweeter_follow";
    readonly indexName: string = "follow_index";

    private readonly client = DynamoDBDocumentClient.from(new DynamoDBClient({ region: "us-east-2" }));

    async getPageOfFollowers(userAlias: string, pageSize: number, lastItem: UserDTO | null): Promise<[UserDTO[], boolean]> {
        return this.getFollows(userAlias, pageSize, lastItem, "followers");
    }

    async getPageOfFollowees(userAlias: string, pageSize: number, lastItem: UserDTO | null): Promise<[UserDTO[], boolean]> {

        return this.getFollows(userAlias, pageSize, lastItem, "followees");
    }

    async isFollower(userAlias: string, userToCheckAlias: string): Promise<boolean> 
    {
        const command = new GetCommand({
            TableName: this.tableName,
            Key: {
                follower_alias: userAlias,
                followee_alias: userToCheckAlias,
            },
        });
        try {
            const response = await this.client.send(command);
            return response.Item !== undefined;
        }catch (error) {
            throw Error("Checking follow status returned with: " + error);
        }
    }

    async getFollowerCount(userAlias: string): Promise<number>
    {
        const data = await this.getUserData(userAlias);
        return data.Item?.follower_count ?? 0;
    }

    async getFolloweeCount(userAlias: string): Promise<number> {
        const data = await this.getUserData(userAlias);
        return data.Item?.followee_count ?? 0;
    }

    async follow(followerAlias: string, userToFollow: string): Promise<void> {
        const command = new PutCommand({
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

    async unfollow(followerAlias: string, userToUnfollow: string): Promise<void> {
        const params = {
            TableName: this.tableName,
            Key: {
                follower_alias: followerAlias,
                followee_alias: userToUnfollow
            },
            ConditionExpression: "attribute_exists(follower_alias)"
        };
        await this.client.send(new DeleteCommand(params));

        await this.updateFollowCount(followerAlias, "followee_count", -1);
        await this.updateFollowCount(userToUnfollow, "follower_count", -1);
    }

    async getPageOfFollowerAliases(userAlias: string, pageSize: number, lastFollowerAlias: string | null): Promise<[string[], boolean]> {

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
            const output = await this.client.send(
                new QueryCommand(params)
            );

            const aliases: string[] = [];

            for (const item of output.Items ?? []) {
                aliases.push(item.follower_alias);
            }

            const hasMorePages = output.LastEvaluatedKey !== undefined;

            return [aliases, hasMorePages];

        } catch (error) {
            throw Error(`Getting follower aliases failed with: ${error}`);
        }
    }
    //prevent duplication methods:
    private async getUserDTO(alias: string): Promise<UserDTO>
    {
        const output = await this.getUserData(alias)

        if (!output.Item) {
            throw Error("User not found: " + alias);
        }
        const user = new User(
            output.Item.first_Name,
            output.Item.last_Name,
            output.Item.alias,
            output.Item.image_URL
        );

        return user.DTO;
    }
    private async getUserData(userAlias : string) {
        const params = {
            TableName: "tweeter_user",
            Key: {
                alias: userAlias
            }
        };
        const data = await this.client.send(new GetCommand(params));
        return data;
    }
    private async updateFollowCount(
        alias: string,
        attribute: "follower_count" | "followee_count",
        change: number
    ): Promise<void> {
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

        await this.client.send(new UpdateCommand(params));
    }
    private async getFollows(
        userAlias: string,
        pageSize: number,
        lastItem: UserDTO | null,
        direction: "followers" | "followees"
    ): Promise<[UserDTO[], boolean]> {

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
            const output = await this.client.send(
                new QueryCommand(params)
            );

            const users: UserDTO[] = [];

            for (const item of output.Items ?? []) {
                const alias = isFollowers
                    ? item.follower_alias
                    : item.followee_alias;

                const user = await this.getUserDTO(alias);
                users.push(user);
            }

            const hasMorePages = output.LastEvaluatedKey !== undefined;

            return [users, hasMorePages];

        } catch (error) {
            throw Error(`Getting ${direction} failed with: ${error}`);
        }
    }

}