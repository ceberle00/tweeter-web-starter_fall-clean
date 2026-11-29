import { Service } from "./Service";
import bcrypt from 'bcryptjs';


export class AuthorizationService implements Service
{
    //maybe more???? find out hehe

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