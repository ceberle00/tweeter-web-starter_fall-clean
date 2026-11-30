import { PostStatusRequest } from "tweeter-shared";
import { StatusService } from "../../model/service/StatusService";
import { TweeterResponse } from "tweeter-shared/dist/model/net/response/TweeterResponse";
import { DAOFactory } from "../../dao/classes/DAOFactory";

//does nothing lmao
export const handler = async (request: PostStatusRequest) : Promise<TweeterResponse> => {
    const factory = new DAOFactory()
    const statusService = new StatusService(factory);
    await statusService.postStatus(request.token, request.post);
    return {
        success: true,
        message: null,
    }
}