import { UserDTO } from "tweeter-shared";

export interface FollowDAOInterface {
    //need to check back, use of status/user objects and when it can be used, for now, leave them
    getPageOfFollowers(userAlias: string, pageSize: number, lastItem: UserDTO | null) : Promise<[UserDTO[], boolean]>;
    getPageOfFollowees(userAlias: string, pageSize: number, lastItem: UserDTO | null) : Promise<[UserDTO[], boolean]>;
    isFollower(userAlias: string, userToCheckAlias: string): Promise<boolean>;
    getFollowerCount(userAlias: string): Promise<number>;
    getFolloweeCount(userAlias: string): Promise<number>;
    follow(followerAlias : string, userToFollow : string) : Promise<void>; //fix this later, need to figure out how
    unfollow(followerAlias : string, userToUnfollow : string) : Promise<void>

    //for 4b
    getPageOfFollowerAliases(userAlias: string, pageSize: number, lastFollowerAlias: string | null): Promise<[string[], boolean]>;
}