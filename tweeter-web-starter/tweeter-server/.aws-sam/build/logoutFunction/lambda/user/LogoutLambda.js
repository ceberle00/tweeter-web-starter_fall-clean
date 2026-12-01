"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handler = void 0;
const UserService_1 = require("../../model/service/UserService");
const DAOFactory_1 = require("../../dao/classes/DAOFactory");
const handler = async (request) => {
    const factory = new DAOFactory_1.DAOFactory();
    const userService = new UserService_1.UserService(factory);
    await userService.logout(request.token);
    return {
        success: true,
        message: null
    };
};
exports.handler = handler;
