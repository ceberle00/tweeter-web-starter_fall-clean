import { CheckIfFollowRequest, CheckIfFollowResponse } from "tweeter-shared";
import { FollowService } from "../../model/service/FollowService";
import { DAOFactory } from "../../dao/classes/DAOFactory";

export const handler = async (request: CheckIfFollowRequest) : Promise<CheckIfFollowResponse> => {
    //need two users, pass in through request
    const factory = new DAOFactory()
    //response just needs a boolean, extra along with built in success and message
    const followService = new FollowService(factory);
    const isFollowing = await followService.getIsFollowerStatus(request.token, request.userAlias, request.selectedUserAlias);
    return {
        success: true,
        message: null,
        isFollowing: isFollowing
    }
}