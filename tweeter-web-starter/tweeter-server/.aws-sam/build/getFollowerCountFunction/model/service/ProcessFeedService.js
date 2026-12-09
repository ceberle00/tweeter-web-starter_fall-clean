"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProcessFeedService = void 0;
const tweeter_shared_1 = require("tweeter-shared");
class ProcessFeedService {
    feedDAO;
    constructor(factory) {
        this.feedDAO = factory.getFeedDAO();
    }
    async processFeed(status, followerAliases) {
        const actualStatus = tweeter_shared_1.Status.fromDTO(status);
        if (actualStatus == null) {
            throw new Error("Status is null");
        }
        try {
            await this.feedDAO.addFeedItems(followerAliases, actualStatus);
        }
        catch (error) {
            throw new Error(`${error}`);
        }
    }
}
exports.ProcessFeedService = ProcessFeedService;
