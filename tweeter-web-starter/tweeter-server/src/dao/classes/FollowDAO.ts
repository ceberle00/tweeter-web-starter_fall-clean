import { UserDTO } from "tweeter-shared";
import { FollowDAOInterface } from "../interface/FollowDAOInterface";

export class FollowDAO implements FollowDAOInterface {
    getPageOfFollowers(userAlias: string, pageSize: number, lastItem: UserDTO | null): Promise<[UserDTO[], boolean]> {
        throw new Error("Method not implemented.");
    }
    getPageOfFollowees(userAlias: string, pageSize: number, lastItem: UserDTO | null): Promise<[UserDTO[], boolean]> {
        throw new Error("Method not implemented.");
    }
    isFollower(userAlias: string, userToCheckAlias: string): Promise<boolean> {
        throw new Error("Method not implemented.");
    }
    getFollowerCount(userAlias: string): Promise<number> {
        throw new Error("Method not implemented.");
    }
    getFolloweeCount(userAlias: string): Promise<number> {
        throw new Error("Method not implemented.");
    }
    follow(followerAlias: string, follower: string, followee: string, userToFollow: string): Promise<void> {
        throw new Error("Method not implemented.");
    }
    unfollow(followerAlias: string, userToUnfollow: string): Promise<void> {
        throw new Error("Method not implemented.");
    }

}