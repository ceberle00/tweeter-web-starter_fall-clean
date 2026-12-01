import { AuthDAOInterface } from "../interface/AuthDAOInterface";
import { PutCommand, GetCommand, DeleteCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { AuthToken } from "tweeter-shared";

export class AuthDAO implements AuthDAOInterface {
    readonly tableName : string = "tweeter_auth";
    private readonly client = DynamoDBDocumentClient.from(new DynamoDBClient({ region: "us-east-2" }));

    async getAliasFromAuthtoken(auth: string): Promise<string>
    {
        const params =
        {
            TableName: this.tableName,
            Key: {
                token: auth
            }
        }
        try {
            const output = await this.client.send(new GetCommand(params));
            if (!output.Item){
                throw new Error("Was unable to find alias paired with this auth");
            }
            
            return output.Item!.alias;

        } catch (error) {
            throw new Error("Error getting alias from auth: " + error);
        }
    }
    async updateTimestamp(authToken: string, currTime: number) : Promise<void>
    {
        const params = {
            TableName: this.tableName,
            Key: {
                token: authToken
            },
            ExpressionAttributeNames: {
                "#token": "token"
            },
            UpdateExpression: "SET last_activity = :timestamp",
            ExpressionAttributeValues: {
                ":timestamp": currTime
            },
            ConditionExpression: "attribute_exists(#token)"
        };
        await this.client.send(new UpdateCommand(params));
    }
    async getTimeStampFromToken(token: string): Promise<number>
    {
        const params =
        {
            TableName: this.tableName,
            Key: {
                token: token
            }
        }
        try {
            const output = await this.client.send(new GetCommand(params));
            if (!output.Item){
                throw new Error("Was unable to find alias paired with this auth");
            }
            
            return output.Item!.last_activity;

        } catch (error) {
            throw new Error("Error getting alias from auth: " + error);
        }
    }

    async createAuthToken(user: string): Promise<string>
    {
        const token = AuthToken.Generate()
        const params =
        {
            TableName: this.tableName,
            Item: {
                token : token.token,
                alias: user,
                last_activity: Date.now()
            }
        }
        try {
            await this.client.send(new PutCommand(params));
            return token.token
        } catch (error) {
            throw Error("Creating new authToken failed with: " + error);
        }
    }

    async deleteAuth(token: string): Promise<void> {
        const params = {
            TableName: this.tableName,
            Key: {
                token: token
            }
        }
        try {
            await this.client.send(new DeleteCommand(params))
        }
        catch (error) {
            throw Error("Deleting authToken failed with: " + error);
        }
    }
    
}