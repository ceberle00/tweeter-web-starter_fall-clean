import { TweeterResponse } from "tweeter-shared";
import { TokenRequest } from "tweeter-shared/dist/model/net/request/TokenRequest";
import { UserService } from "../../model/service/UserService";
import { DAOFactory } from "../../dao/classes/DAOFactory";

export const handler = async (request: TokenRequest) : Promise<TweeterResponse> => {
    const factory = new DAOFactory()
    const userService = new UserService(factory);
    await userService.logout(request.token);
    return {
        success: true,
        message: null
    }
}