"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handler = void 0;
const StatusService_1 = require("../../model/service/StatusService");
const DAOFactory_1 = require("../../dao/classes/DAOFactory");
//does nothing lmao
const handler = async (request) => {
    const factory = new DAOFactory_1.DAOFactory();
    const statusService = new StatusService_1.StatusService(factory);
    await statusService.postStatus(request.token, request.post);
    return {
        success: true,
        message: null,
    };
};
exports.handler = handler;
