"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handler = void 0;
const ProcessStatusService_1 = require("../../model/service/ProcessStatusService");
const DAOFactory_1 = require("../../dao/classes/DAOFactory");
const handler = async (event) => {
    const factory = new DAOFactory_1.DAOFactory();
    const server = new ProcessStatusService_1.ProcessStatusService(factory);
    for (const record of event.Records) {
        const body = JSON.parse(record.body);
        const alias = body.authorAlias;
        const status = body.status;
        try {
            await server.processStatus(status, alias);
        }
        catch (error) {
            throw new Error(`Error in lambda: ${error}`);
        }
    }
};
exports.handler = handler;
