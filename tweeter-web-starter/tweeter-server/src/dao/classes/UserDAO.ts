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
        const output = await this.client.send(new GetCommand(params));
        console.log(output);
        return output.Item == undefined
        ? null
        : new User(
            output.Item.firstName,
            output.Item.lastName,
            output.Item.alias,
            output.Item.imageUrl
        );
    }
    createNewUser(firstName: string, lastName: string, alias: string, password: string, imageUrl: string): Promise<User>
    {
        throw new Error("Method not implemented.");
    }
    getUserWithPassword(alias: string): Promise<{ user: User; passwordHashed: string; } | null> 
    {
        throw new Error("Method not implemented.");
    }
}