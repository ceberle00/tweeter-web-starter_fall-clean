"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DAOFactory = void 0;
const AuthDAO_1 = require("./AuthDAO");
const FeedDAO_1 = require("./FeedDAO");
const FollowDAO_1 = require("./FollowDAO");
const S3DAO_1 = require("./S3DAO");
const StoryDAO_1 = require("./StoryDAO");
const UserDAO_1 = require("./UserDAO");
class DAOFactory {
    getUserDAO() {
        return new UserDAO_1.UserDAO();
    }
    getStoryDAO() {
        return new StoryDAO_1.StoryDAO();
    }
    getFollowDAO() {
        return new FollowDAO_1.FollowDAO();
    }
    getFeedDAO() {
        return new FeedDAO_1.FeedDAO();
    }
    getAuthDAO() {
        return new AuthDAO_1.AuthDAO();
    }
    getS3DAO() {
        return new S3DAO_1.S3DAO();
    }
}
exports.DAOFactory = DAOFactory;
