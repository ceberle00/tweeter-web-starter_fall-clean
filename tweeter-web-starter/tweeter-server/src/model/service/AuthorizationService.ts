import { AuthDAOInterface } from "../../dao/interface/AuthDAOInterface";
import { DAOFactoryInterface } from "../../dao/interface/DAOFactoryInterface";
import { Service } from "./Service";
import bcrypt from 'bcryptjs';


export class AuthorizationService implements Service
{
    private authDAO : AuthDAOInterface
    constructor(factory : DAOFactoryInterface)
    {
        this.authDAO = factory.getAuthDAO()
    }

    public async validateAuth(authToken: string): Promise<string>
    {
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
    public async hashPassword(password: string) : Promise<string>
    {
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash(password, salt);
        return hash
    }
    public async comparePassword(password : string, hashedPass : string) : Promise<boolean>
    {
        return await bcrypt.compare(password, hashedPass);
    }
}