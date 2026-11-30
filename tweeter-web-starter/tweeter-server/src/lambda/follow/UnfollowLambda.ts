import { ChangeFollowStatusResponse, FollowRequests } from "tweeter-shared";
import { FollowService } from "../../model/service/FollowService";
import { DAOFactory } from "../../dao/classes/DAOFactory";

export const handler = async (request: FollowRequests) : Promise<ChangeFollowStatusResponse> => {
    const factory = new DAOFactory()
    const followService = new FollowService(factory);
    const [followerCount, followeeCount] = await followService.unfollow(request.token, request.userAlias)
    return {
        success: true,
        message: null,
        followerCount: followerCount,
        followeeCount: followeeCount,
    }
}