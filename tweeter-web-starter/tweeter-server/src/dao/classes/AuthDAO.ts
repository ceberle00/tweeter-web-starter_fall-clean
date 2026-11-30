import { AuthDAOInterface } from "../interface/AuthDAOInterface";

export class AuthDAO implements AuthDAOInterface {
    getAliasFromAuthtoken(auth: string): Promise<string> {
        throw new Error("Method not implemented.");
    }
    createAuthToken(user: string): Promise<string> {
        throw new Error("Method not implemented.");
    }
    deleteAuth(token: string): Promise<void> {
        throw new Error("Method not implemented.");
    }
    
}