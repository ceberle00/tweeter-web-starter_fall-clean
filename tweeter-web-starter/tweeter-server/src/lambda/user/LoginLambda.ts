import { AuthenticationResponse, LoginRequest } from "tweeter-shared";
import { UserService } from "../../model/service/UserService";
import { DAOFactory } from "../../dao/classes/DAOFactory";

export const handler = async (request: LoginRequest) : Promise<AuthenticationResponse> => {
    const factory = new DAOFactory()
    const userService = new UserService(factory);
    const [user, authToken] = await userService.login(request.userAlias, request.password);
    return {
        success: true,
        message: null,
        user: user,
        authToken: authToken
    }
}