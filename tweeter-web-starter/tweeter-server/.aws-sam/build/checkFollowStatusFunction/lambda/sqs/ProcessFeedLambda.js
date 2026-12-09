"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handler = void 0;
const DAOFactory_1 = require("../../dao/classes/DAOFactory");
const ProcessFeedService_1 = require("../../model/service/ProcessFeedService");
const handler = async (event) => {
    const factory = new DAOFactory_1.DAOFactory();
    const server = new ProcessFeedService_1.ProcessFeedService(factory);
    for (const record of event.Records) {
        const body = JSON.parse(record.body);
        const followerAliases = body.followerAliases;
        const status = body.status;
        try {
            await server.processFeed(status, followerAliases);
        }
        catch (error) {
            throw new Error(`${error}`);
        }
    }
};
exports.handler = handler;
