"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthDAO = void 0;
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
const lib_dynamodb_2 = require("@aws-sdk/lib-dynamodb");
const client_dynamodb_1 = require("@aws-sdk/client-dynamodb");
const tweeter_shared_1 = require("tweeter-shared");
class AuthDAO {
    tableName = "tweeter_auth";
    client = lib_dynamodb_2.DynamoDBDocumentClient.from(new client_dynamodb_1.DynamoDBClient({ region: "us-east-2" }));
    async getAliasFromAuthtoken(auth) {
        const params = {
            TableName: this.tableName,
            Key: {
                token: auth
            }
        };
        try {
            const output = await this.client.send(new lib_dynamodb_1.GetCommand(params));
            if (!output.Item) {
                throw new Error("Was unable to find alias paired with this auth");
            }
            return output.Item.alias;
        }
        catch (error) {
            throw new Error("Error getting alias from auth: " + error);
        }
    }
    async updateTimestamp(authToken, currTime) {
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
        await this.client.send(new lib_dynamodb_1.UpdateCommand(params));
    }
    async getTimeStampFromToken(token) {
        const params = {
            TableName: this.tableName,
            Key: {
                token: token
            }
        };
        try {
            const output = await this.client.send(new lib_dynamodb_1.GetCommand(params));
            if (!output.Item) {
                throw new Error("Was unable to find alias paired with this auth");
            }
            return output.Item.last_activity;
        }
        catch (error) {
            throw new Error("Error getting alias from auth: " + error);
        }
    }
    async createAuthToken(user) {
        const token = tweeter_shared_1.AuthToken.Generate();
        const params = {
            TableName: this.tableName,
            Item: {
                token: token.token,
                alias: user,
                last_activity: Date.now()
            }
        };
        try {
            await this.client.send(new lib_dynamodb_1.PutCommand(params));
            return token.token;
        }
        catch (error) {
            throw Error("Creating new authToken failed with: " + error);
        }
    }
    async deleteAuth(token) {
        const params = {
            TableName: this.tableName,
            Key: {
                token: token
            }
        };
        try {
            await this.client.send(new lib_dynamodb_1.DeleteCommand(params));
        }
        catch (error) {
            throw Error("Deleting authToken failed with: " + error);
        }
    }
}
exports.AuthDAO = AuthDAO;
