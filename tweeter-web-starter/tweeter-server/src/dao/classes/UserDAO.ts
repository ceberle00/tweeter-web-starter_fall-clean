import { User } from "tweeter-shared";
import { UserDAOInterface } from "../interface/UserDAOInterface";
import { PutCommand, GetCommand } from "@aws-sdk/lib-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";

export class UserDAO implements UserDAOInterface
{
    readonly tableName : string = "tweeter_user";
    private readonly client = DynamoDBDocumentClient.from(new DynamoDBClient({ region: "us-east-2" }));

    async getUserByAlias(alias: string): Promise<User | null>
    {
        const params =
        {
            TableName: this.tableName,
            Key: {
                alias: alias
            }
        }
        try {
            const output = await this.client.send(new GetCommand(params));
            return output.Item == undefined
            ? null
            : new User(
                output.Item.first_Name,
                output.Item.last_Name,
                output.Item.alias,
                output.Item.image_URL
            );
        } catch (error) {
            throw Error("Returning user from alias failed with: " + error);
        }
    }
    async createNewUser(firstName: string, lastName: string, alias: string, passwordHashed: string, imageUrl: string): Promise<User>
    {
        const params =
        {
            TableName: this.tableName,
            Item: {
                alias: alias,
                first_Name: firstName,
                last_Name: lastName,
                passwordHashed: passwordHashed,
                image_URL: imageUrl,
                followee_count: 0,
                follower_count: 0
            },
            ConditionExpression: "attribute_not_exists(alias)"
        }
        try {
            await this.client.send(new PutCommand(params));
            return new User(firstName, lastName, alias, imageUrl);
        } catch (error) {
            throw Error("Creating new user failed with: " + error);
        }
    }
    async getUserAndPassword(alias: string): Promise<{ user: User; passwordHashed: string; } | null>
    {
        const params =
        {
            TableName: this.tableName,
            Key: {
                alias: alias
            }
        }
        try {
            const output = await this.client.send(new GetCommand(params));
            if (!output.Item) return null;
            return {
                user: new User(
                output.Item.first_Name,
                output.Item.last_Name,
                output.Item.alias,
                output.Item.image_URL
                ), 
                passwordHashed: output.Item.passwordHashed
            }
        } catch (error) {
            throw Error("Getting user and password failed with: " + error);
        }
    }
}