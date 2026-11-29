import { User } from "tweeter-shared";

export interface UserDAOInterface {
    getUserByAlias(alias: string) : Promise<User | null>;
    createNewUser(firstName: string, lastName: string, alias: string, password: string, imageUrl : string) : Promise<User>;
    getUserWithPassword(alias : string) : Promise<{user : User, passwordHashed : string} | null>;
}