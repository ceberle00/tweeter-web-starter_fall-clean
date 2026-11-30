import { GetUserRequest, GetUserResponse } from "tweeter-shared";
import { UserService } from "../../model/service/UserService";
import { DAOFactory } from "../../dao/classes/DAOFactory";

export const handler = async (request: GetUserRequest) : Promise<GetUserResponse> => {
    const factory = new DAOFactory()
    const userService = new UserService(factory);
    const user = await userService.getUser(request.token, request.userAlias);
    return {
        success: true,
        message: null,
        user: user
    }
}