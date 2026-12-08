"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
const AuthorizationService_1 = require("./AuthorizationService");
class UserService {
    userDAO;
    authDAO;
    authService;
    S3DAO;
    constructor(factory) {
        this.userDAO = factory.getUserDAO();
        this.authDAO = factory.getAuthDAO();
        this.S3DAO = factory.getS3DAO();
        this.authService = new AuthorizationService_1.AuthorizationService(factory);
    }
    async getUser(authToken, alias) {
        await this.authService.validateAuth(authToken);
        const user = await this.userDAO.getUserByAlias(alias);
        return user === null ? null : user.DTO;
    }
    ;
    async login(alias, password) {
        alias = this.normalizeAlias(alias);
        const result = await this.userDAO.getUserAndPassword(alias);
        if (result === null) {
            throw new Error("bad-request: Invalid user");
        }
        const isValid = await this.authService.comparePassword(password, result.passwordHashed);
        if (!isValid) {
            throw new Error("unauthorized: Invalid user or password");
        }
        return [result.user.DTO, await this.authDAO.createAuthToken(alias)];
    }
    ;
    async logout(authToken) {
        await this.authService.validateAuth(authToken); //not sure
        await this.authDAO.deleteAuth(authToken); //also not sure
    }
    ;
    async register(firstName, lastName, alias, password, userImageBytes, imageFileExtension) {
        alias = this.normalizeAlias(alias);
        // Not neded now, but will be needed when you make the request to the server in milestone 3
        const userImageByte = userImageBytes;
        const fileName = `${alias}.${imageFileExtension}`;
        // TODO: Replace with the result of calling the server
        const url = await this.S3DAO.putImage(fileName, userImageByte);
        const passwordHash = await this.authService.hashPassword(password);
        const user = await this.userDAO.createNewUser(firstName, lastName, alias, passwordHash, url);
        if (user === null) {
            throw new Error("bad-request: Invalid Registration");
        }
        return [user.DTO, await this.authDAO.createAuthToken(alias)];
    }
    ;
    normalizeAlias(alias) {
        alias = alias.trim();
        return alias.startsWith("@") ? alias : `@${alias}`;
    }
}
exports.UserService = UserService;
