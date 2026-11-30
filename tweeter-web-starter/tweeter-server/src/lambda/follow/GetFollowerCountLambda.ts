import { FollowCountResponse, FollowRequests } from "tweeter-shared";
import { FollowService } from "../../model/service/FollowService";
import { DAOFactory } from "../../dao/classes/DAOFactory";

export const handler = async (request: FollowRequests) : Promise<FollowCountResponse> => {
    const factory = new DAOFactory()
    const followService = new FollowService(factory);
    const followerCount = await followService.getFollowerCount(request.token, request.userAlias);
    return {
        success: true,
        message: null,
        followCount: followerCount
    }

}