"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FeedDAO = void 0;
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
const BaseStatusDAO_1 = require("./BaseStatusDAO");
class FeedDAO extends BaseStatusDAO_1.BaseStatusDAO {
    constructor() {
        super("tweeter_feed", "receiver_alias");
    }
    async getMoreFeedItems(userAlias, pageSize, lastItem) {
        return await this.getMoreItems(userAlias, pageSize, lastItem);
    }
    async addFeedItem(followerAlias, newStatus) {
        const params = {
            TableName: this.tableName,
            Item: {
                receiver_alias: followerAlias,
                timestamp: newStatus.timestamp,
                author_alias: newStatus.user.alias,
                first_name: newStatus.user.firstName,
                last_name: newStatus.user.lastName,
                image_url: newStatus.user.imageUrl,
                post: newStatus.post
            },
            ConditionExpression: "attribute_not_exists(receiver_alias)"
        };
        try {
            await this.client.send(new lib_dynamodb_1.PutCommand(params));
        }
        catch (error) {
            throw Error("Adding new feedItem failed with: " + error);
        }
    }
}
exports.FeedDAO = FeedDAO;
