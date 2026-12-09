"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthorizationService = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
class AuthorizationService {
    authDAO;
    constructor(factory) {
        this.authDAO = factory.getAuthDAO();
    }
    async validateAuth(authToken) {
        const alias = await this.authDAO.getAliasFromAuthtoken(authToken);
        if (!alias) {
            throw new Error("[Unauthorized] Invalid token");
        }
        const timestamp = await this.authDAO.getTimeStampFromToken(authToken);
        const currTime = Date.now();
        const timeDifference = currTime - timestamp;
        const timeout = 60 * 60 * 1000;
        if (!Number.isFinite(timestamp) || timeDifference >= timeout) {
            await this.authDAO.deleteAuth(authToken);
            throw new Error("[Unauthorized] Token expired");
        }
        await this.authDAO.updateTimestamp(authToken, currTime);
        return alias;
    }
    async hashPassword(password) {
        const salt = await bcryptjs_1.default.genSalt(10);
        const hash = await bcryptjs_1.default.hash(password, salt);
        return hash;
    }
    async comparePassword(password, hashedPass) {
        return await bcryptjs_1.default.compare(password, hashedPass);
    }
}
exports.AuthorizationService = AuthorizationService;
