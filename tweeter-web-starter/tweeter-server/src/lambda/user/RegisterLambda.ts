import { AuthenticationResponse, RegisterRequest } from "tweeter-shared";
import { UserService } from "../../model/service/UserService";
import { DAOFactory } from "../../dao/classes/DAOFactory";

export const handler = async (request: RegisterRequest) : Promise<AuthenticationResponse> => {
    const factory = new DAOFactory()
    const userService = new UserService(factory);
    const [user, authToken] = await userService.register(
        request.firstName,
        request.lastName,
        request.userAlias,
        request.password,
        request.userImageBytes,
        request.imageFileExtension
    );
    return {
        success: true,
        message: null,
        user: user,
        authToken: authToken
    }
}