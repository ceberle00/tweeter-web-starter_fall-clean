"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProcessStatusService = void 0;
const SQSService_1 = require("./SQSService");
class ProcessStatusService {
    followDAO;
    sqsService;
    constructor(factory) {
        this.followDAO = factory.getFollowDAO();
        this.sqsService = new SQSService_1.SQSService();
    }
    async processStatus(status, authorAlias) {
        const queueURL = process.env.FEED_QUEUE_URL;
        if (!queueURL) {
            throw new Error("FEED_QUEUE_URL is not configured");
        }
        let hasMore = true;
        let lastFollowerAlias = null;
        const pagesize = 500;
        const groupsize = 25;
        while (hasMore) {
            const [aliases, hasMorePages] = await this.followDAO.getPageOfFollowerAliases(authorAlias, pagesize, lastFollowerAlias);
            hasMore = hasMorePages;
            if (aliases.length === 0) {
                break;
            }
            for (let i = 0; i < aliases.length; i += groupsize) {
                const batch = aliases.slice(i, i + groupsize);
                const message = {
                    status: status,
                    followerAliases: batch
                };
                try {
                    await this.sqsService.sendMessage(queueURL, message);
                }
                catch (error) {
                    throw new Error(`Failed to send message ${error}`);
                }
            }
            lastFollowerAlias = aliases[aliases.length - 1];
        }
    }
}
exports.ProcessStatusService = ProcessStatusService;
