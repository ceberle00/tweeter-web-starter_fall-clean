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
        return await this.authDAO.getAliasFromAuthtoken(authToken);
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