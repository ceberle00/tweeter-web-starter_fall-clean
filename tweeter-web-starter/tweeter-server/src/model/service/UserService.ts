import { FakeData, UserDTO } from "tweeter-shared";
import { Service } from "./Service";
import { Buffer } from "buffer";
import { AuthDAOInterface } from "../../dao/interface/AuthDAOInterface";
import { DAOFactoryInterface } from "../../dao/interface/DAOFactoryInterface";
import { S3DAOInterface } from "../../dao/interface/S3DAOInterface";
import { UserDAOInterface } from "../../dao/interface/UserDAOInterface";
import { AuthorizationService } from "./AuthorizationService";

export class UserService implements Service
{
    private userDAO: UserDAOInterface;
    private authDAO : AuthDAOInterface;
    private authService : AuthorizationService
    private S3DAO : S3DAOInterface

    constructor(factory: DAOFactoryInterface) {
        this.userDAO = factory.getUserDAO();
        this.authDAO = factory.getAuthDAO();
        this.S3DAO = factory.getS3DAO();
        this.authService = new AuthorizationService(factory)
    }

    public async getUser (
        authToken: string,
        alias: string
    ): Promise<UserDTO | null> 
    {
        await this.authService.validateAuth(authToken)
        const user = await this.userDAO.getUserByAlias(alias);
        return user === null ? null : user.DTO
    };
    public async login (
        alias: string,
        password: string
    ): Promise<[UserDTO, string]> {
        const result = await this.userDAO.getUserAndPassword(alias);
        if (result === null) {
            throw new Error("Invalid user");
        }
        const isValid = await this.authService.comparePassword(password, result.passwordHashed);
        if (!isValid) {
            throw new Error("Invalid password")
        }
        return [result.user.DTO, await this.authDAO.createAuthToken(alias)]
    };

    public async logout (authToken: string): Promise<void>
    {
        await this.authService.validateAuth(authToken) //not sure
        await this.authDAO.deleteAuth(authToken); //not sure
    };
    public async register (
        firstName: string,
        lastName: string,
        alias: string,
        password: string,
        userImageBytes: string,
        imageFileExtension: string
    ): Promise<[UserDTO, string]> {
        // Not neded now, but will be needed when you make the request to the server in milestone 3
        const userImageByte: string = userImageBytes
        const fileName = `${alias}.${imageFileExtension}`;
        // TODO: Replace with the result of calling the server
        const url = await this.S3DAO.putImage(fileName, userImageByte)
        const passwordHash = await this.authService.hashPassword(password)
        const user = await this.userDAO.createNewUser(firstName, lastName, alias, passwordHash, url);
        if (user === null) {
            throw new Error("Invalid Registration");
        }

        return [user.DTO, await this.authDAO.createAuthToken(alias)];
    };
    private async authenticate(alias: string, password: string, message: string): Promise<[UserDTO, string]>
    {
        //passed in alias and password, not used now but will be eventually
        const user = FakeData.instance.firstUser;
        if (user === null) {
            throw new Error(`Invalid ${message}`);
        }

        return [user.DTO, FakeData.instance.authToken.token];
    }
}