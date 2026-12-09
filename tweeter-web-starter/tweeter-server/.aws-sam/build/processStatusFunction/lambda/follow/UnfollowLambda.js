"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handler = void 0;
const FollowService_1 = require("../../model/service/FollowService");
const DAOFactory_1 = require("../../dao/classes/DAOFactory");
const handler = async (request) => {
    const factory = new DAOFactory_1.DAOFactory();
    const followService = new FollowService_1.FollowService(factory);
    const [followerCount, followeeCount] = await followService.unfollow(request.token, request.userAlias);
    return {
        success: true,
        message: null,
        followerCount: followerCount,
        followeeCount: followeeCount,
    };
};
exports.handler = handler;
