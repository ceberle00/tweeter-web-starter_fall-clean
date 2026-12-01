export interface AuthDAOInterface
{
    getAliasFromAuthtoken(auth : string) : Promise<string>;
    createAuthToken(user : string) : Promise<string>;
    deleteAuth(token : string) : Promise<void>;
    getTimeStampFromToken(token: string): Promise<number>;
    updateTimestamp(authToken: string, timestamp: number): Promise<void>;
}