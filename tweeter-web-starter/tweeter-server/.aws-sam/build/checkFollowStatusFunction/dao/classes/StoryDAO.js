"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StoryDAO = void 0;
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
const BaseStatusDAO_1 = require("./BaseStatusDAO");
class StoryDAO extends BaseStatusDAO_1.BaseStatusDAO {
    constructor() {
        super("tweeter_story", "user_alias");
    }
    async getMoreStoryItems(userAlias, pageSize, lastItem) {
        return await this.getMoreItems(userAlias, pageSize, lastItem);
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
