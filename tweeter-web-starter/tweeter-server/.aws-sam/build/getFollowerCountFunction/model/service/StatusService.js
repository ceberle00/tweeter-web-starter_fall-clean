"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StatusService = void 0;
const tweeter_shared_1 = require("tweeter-shared");
const AuthorizationService_1 = require("./AuthorizationService");
const SQSService_1 = require("./SQSService");
class StatusService {
    authService;
    followDAO;
    feedDAO;
    storyDAO;
    SQSService;
    constructor(factory) {
        this.feedDAO = factory.getFeedDAO();
        this.storyDAO = factory.getStoryDAO();
        this.followDAO = factory.getFollowDAO();
        this.authService = new AuthorizationService_1.AuthorizationService(factory);
        this.SQSService = new SQSService_1.SQSService();
    }
    async loadMoreStoryItems(authToken, userAlias, pageSize, lastItem) {
        await this.authService.validateAuth(authToken);
        const results = await this.storyDAO.getMoreStoryItems(userAlias, pageSize, tweeter_shared_1.Status.fromDTO(lastItem));
        const [items, hasMore] = results;
        return [items.map(item => item.DTO), hasMore];
    }
    ;
    async loadMoreFeedItems(authToken, userAlias, pageSize, lastItem) {
        await this.authService.validateAuth(authToken);
        const results = await this.feedDAO.getMoreFeedItems(userAlias, pageSize, tweeter_shared_1.Status.fromDTO(lastItem));
        const [items, hasMore] = results;
        return [items.map(item => item.DTO), hasMore];
    }
    ;
    async postStatus(authToken, newStatus) {
        const authenticatedAlias = await this.authService.validateAuth(authToken);
        const status = tweeter_shared_1.Status.fromDTO(newStatus);
        if (!status) {
            throw new Error("[Bad Request] Invalid status");
        }
        if (status.user.alias !== authenticatedAlias) {
            throw new Error("[Unauthorized] Invalid status author");
        }
        await this.storyDAO.createStatus(status); //keep up until here?
        let hasMore = true;
        let lastItem = null;
        const message = {
            status: newStatus,
            authorAlias: status.user.alias
        };
        const queueURL = process.env.STATUS_QUEUE_URL;
        if (!queueURL) {
            throw new Error("STATUS_QUEUE_URL is not configured");
        }
        await this.SQSService.sendMessage(queueURL, message);
        `while (hasMore) {
            const [followers, hasMorePages] = await this.followDAO.getPageOfFollowers(status.user.alias, 25, lastItem);
            
            for (const follower of followers) {
                await this.feedDAO.addFeedItem(follower.alias, status);
            }

            if (followers.length === 0) {
                break;
            }

            hasMore = hasMorePages;
            lastItem = followers[followers.length - 1];
        }`;
    }
    ;
}
exports.StatusService = StatusService;
