import { UserDTO } from "tweeter-shared";
import { Service } from "./Service";
import { DAOFactoryInterface } from "../../dao/interface/DAOFactoryInterface";
import { AuthorizationService } from "./AuthorizationService";
import { FollowDAOInterface } from "../../dao/interface/FollowDAOInterface";

export class FollowService implements Service
{
    private authService : AuthorizationService;
    private followDAO : FollowDAOInterface;

    constructor(factory: DAOFactoryInterface) {
        this.followDAO = factory.getFollowDAO();
        this.authService = new AuthorizationService(factory)
    }
    public async loadMoreFollowees (
        token: string,
        userAlias: string,
        pageSize: number,
        lastItem: UserDTO | null
    ): Promise<[UserDTO[], boolean]> {
        await this.authService.validateAuth(token);

        return await this.followDAO.getPageOfFollowees(userAlias, pageSize, lastItem);
    }

    public async loadMoreFollowers (
            token: string,
            userAlias: string,
            pageSize: number,
            lastItem: UserDTO | null
    ): Promise<[UserDTO[], boolean]> {
        await this.authService.validateAuth(token);
        return await this.followDAO.getPageOfFollowers(userAlias, pageSize, lastItem);
    };

    public async getIsFollowerStatus (
        authToken: string,
        user: string,
        selectedUser: string,
    ): Promise<boolean> {
        await this.authService.validateAuth(authToken);
        return await this.followDAO.isFollower(user, selectedUser)
        
    };

    public async getFolloweeCount (
        authToken: string,
        user: string,
    ): Promise<number> {
        await this.authService.validateAuth(authToken);
        return await this.followDAO.getFolloweeCount(user)
    };

    public async getFollowerCount (
        authToken: string,
        user: string,
    ): Promise<number> {
        await this.authService.validateAuth(authToken);
        return await this.followDAO.getFollowerCount(user)
    };

    public async follow (
        authToken: string,
        userToFollow: string,
    ): Promise<[followerCount: number, followeeCount: number]> {
        const userAlias = await this.authService.validateAuth(authToken);
        if (userAlias === userToFollow) {
            throw new Error("[Bad Request] Cannot follow yourself");
        }
        await this.followDAO.follow(userAlias, userToFollow);
        //returns the follow numbers of the person being followed and unfollowed, NOT SURE IF THIS IS WHAT THEY WANT
        return this.followStatusChange(authToken, userToFollow);
    };

    public async unfollow (
        authToken: string,
        userToUnfollow: string,
    ): Promise<[followerCount: number, followeeCount: number]> {
        const userAlias = await this.authService.validateAuth(authToken);
        if (userAlias === userToUnfollow) {
            throw new Error("[Bad Request] Cannot unfollow yourself");
        }
        await this.followDAO.unfollow(userAlias, userToUnfollow)
        return this.followStatusChange(authToken, userToUnfollow);
    };

    private async followStatusChange(
        authToken: string,
        userAlias: string
    ): Promise<[number, number]> {

        const followerCount = await this.getFollowerCount(authToken, userAlias);
        const followeeCount = await this.getFolloweeCount(authToken, userAlias);

        console.log("Returning counts:", userAlias, followerCount, followeeCount);
        return [followerCount, followeeCount];
    }
}