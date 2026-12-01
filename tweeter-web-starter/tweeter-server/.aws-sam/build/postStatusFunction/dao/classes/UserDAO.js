"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserDAO = void 0;
const tweeter_shared_1 = require("tweeter-shared");
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
const lib_dynamodb_2 = require("@aws-sdk/lib-dynamodb");
const client_dynamodb_1 = require("@aws-sdk/client-dynamodb");
class UserDAO {
    tableName = "tweeter_user";
    client = lib_dynamodb_2.DynamoDBDocumentClient.from(new client_dynamodb_1.DynamoDBClient({ region: "us-east-2" }));
    async getUserByAlias(alias) {
        const params = {
            TableName: this.tableName,
            Key: {
                alias: alias
            }
        };
        try {
            const output = await this.client.send(new lib_dynamodb_1.GetCommand(params));
            return output.Item == undefined
                ? null
                : new tweeter_shared_1.User(output.Item.first_Name, output.Item.last_Name, output.Item.alias, output.Item.image_URL);
        }
        catch (error) {
            throw Error("Returning user from alias failed with: " + error);
        }
    }
    async createNewUser(firstName, lastName, alias, passwordHashed, imageUrl) {
        const params = {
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
        };
        try {
            await this.client.send(new lib_dynamodb_1.PutCommand(params));
            return new tweeter_shared_1.User(firstName, lastName, alias, imageUrl);
        }
        catch (error) {
            throw Error("Creating new user failed with: " + error);
        }
    }
    async getUserAndPassword(alias) {
        const params = {
            TableName: this.tableName,
            Key: {
                alias: alias
            }
        };
        try {
            const output = await this.client.send(new lib_dynamodb_1.GetCommand(params));
            if (!output.Item)
                return null;
            return {
                user: new tweeter_shared_1.User(output.Item.first_Name, output.Item.last_Name, output.Item.alias, output.Item.image_URL),
                passwordHashed: output.Item.passwordHashed
            };
        }
        catch (error) {
            throw Error("Getting user and password failed with: " + error);
        }
    }
}
exports.UserDAO = UserDAO;
