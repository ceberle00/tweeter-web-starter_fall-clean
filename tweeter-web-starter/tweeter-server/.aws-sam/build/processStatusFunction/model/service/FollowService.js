"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FollowService = void 0;
const AuthorizationService_1 = require("./AuthorizationService");
class FollowService {
    authService;
    followDAO;
    constructor(factory) {
        this.followDAO = factory.getFollowDAO();
        this.authService = new AuthorizationService_1.AuthorizationService(factory);
    }
    async loadMoreFollowees(token, userAlias, pageSize, lastItem) {
        await this.authService.validateAuth(token);
        return await this.followDAO.getPageOfFollowees(userAlias, pageSize, lastItem);
    }
    async loadMoreFollowers(token, userAlias, pageSize, lastItem) {
        await this.authService.validateAuth(token);
        return await this.followDAO.getPageOfFollowers(userAlias, pageSize, lastItem);
    }
    ;
    async getIsFollowerStatus(authToken, user, selectedUser) {
        await this.authService.validateAuth(authToken);
        return await this.followDAO.isFollower(user, selectedUser);
    }
    ;
    async getFolloweeCount(authToken, user) {
        await this.authService.validateAuth(authToken);
        return await this.followDAO.getFolloweeCount(user);
    }
    ;
    async getFollowerCount(authToken, user) {
        await this.authService.validateAuth(authToken);
        return await this.followDAO.getFollowerCount(user);
    }
    ;
    async follow(authToken, userToFollow) {
        const userAlias = await this.authService.validateAuth(authToken);
        if (userAlias === userToFollow) {
            throw new Error("[Bad Request] Cannot follow yourself");
        }
        await this.followDAO.follow(userAlias, userToFollow);
        //returns the follow numbers of the person being followed and unfollowed, NOT SURE IF THIS IS WHAT THEY WANT
        return this.followStatusChange(authToken, userToFollow);
    }
    ;
    async unfollow(authToken, userToUnfollow) {
        const userAlias = await this.authService.validateAuth(authToken);
        if (userAlias === userToUnfollow) {
            throw new Error("[Bad Request] Cannot unfollow yourself");
        }
        await this.followDAO.unfollow(userAlias, userToUnfollow);
        return this.followStatusChange(authToken, userToUnfollow);
    }
    ;
    async followStatusChange(authToken, userAlias) {
        const followerCount = await this.getFollowerCount(authToken, userAlias);
        const followeeCount = await this.getFolloweeCount(authToken, userAlias);
        console.log("Returning counts:", userAlias, followerCount, followeeCount);
        return [followerCount, followeeCount];
    }
}
exports.FollowService = FollowService;
