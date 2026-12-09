"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handler = void 0;
const FollowService_1 = require("../../model/service/FollowService");
const DAOFactory_1 = require("../../dao/classes/DAOFactory");
const handler = async (request) => {
    const factory = new DAOFactory_1.DAOFactory();
    const followService = new FollowService_1.FollowService(factory);
    const [items, hasMore] = await followService.loadMoreFollowers(request.token, request.userAlias, request.pageSize, request.lastItem);
    return {
        success: true,
        message: null,
        items: items,
        hasMore: hasMore
    };
};
exports.handler = handler;
