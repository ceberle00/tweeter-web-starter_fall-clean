import {
    AuthenticationResponse,
    AuthToken,
    ChangeFollowStatusResponse,
    CheckIfFollowRequest,
    CheckIfFollowResponse,
    FollowCountResponse,
    FollowRequests,
    GetUserRequest,
    GetUserResponse,
    LoginRequest,
    PagedUserItemRequest,
    PagedUserItemResponse,
    PostStatusRequest,
    RegisterRequest,
    Status,
    StatusDTO,
    TweeterRequest,
    TweeterResponse,
    User,
    UserDTO,
} from "tweeter-shared";
import { ClientCommunicator } from "./ClientCommunicator";
import { TokenRequest } from "tweeter-shared/dist/model/net/request/TokenRequest";

export class ServerFacade {
    private SERVER_URL = "https://lfpgu19sj4.execute-api.us-east-2.amazonaws.com/prod";

    private clientCommunicator = new ClientCommunicator(this.SERVER_URL);


    //FOLLOW FUNCTIONS
    public async getMoreFollowees(
        request: PagedUserItemRequest<UserDTO>,
    ): Promise<[User[], boolean]> {
        const response = await this.clientCommunicator.doPost<
        PagedUserItemRequest<UserDTO>,
        PagedUserItemResponse<UserDTO>
        >(request, "/followee/list");

        // Convert the UserDTO array returned by ClientCommunicator to a User array
        const items: User[] | null =
        response.success && response.items
            ? response.items.map((dto) => User.fromDTO(dto) as User)
            : null;

        // Handle errors
        if (response.success) {
        if (items == null) {
            throw new Error(`No followees found`);
        } else {
            return [items, response.hasMore];
        }
        } else {
        console.error(response);
        throw new Error(response.message ?? undefined);
        }
    }
    public async getMoreFollowers(
        request: PagedUserItemRequest<UserDTO>,
    ): Promise<[User[], boolean]> {
        const response = await this.clientCommunicator.doPost<
        PagedUserItemRequest<UserDTO>,
        PagedUserItemResponse<UserDTO>
        >(request, "/follower/list");

        const items: User[] | null =
        response.success && response.items
            ? response.items.map((dto) => User.fromDTO(dto) as User)
            : null;

        // Handle errors
        if (response.success) {
        if (items == null) {
            throw new Error(`No followees found`);
        } else {
            return [items, response.hasMore];
        }
        } else {
        console.error(response);
        throw new Error(response.message ?? undefined);
        }

    }
    public async checkIfFollower(
        request: CheckIfFollowRequest
    ): Promise<boolean>
    {
        const response = await this.clientCommunicator.doPost<
            CheckIfFollowRequest,
            CheckIfFollowResponse
        >(request, "/follow/status")
        const isFollow = response.isFollowing
        if (!response.success) {
            console.error(response);
            throw new Error(response.message ?? undefined);
        }
        if (response.isFollowing === undefined || response.isFollowing === null) {
            throw new Error("Invalid server response: isFollowing missing");
        }
        return isFollow;
    }
    public async getFolloweesCount(
        request: FollowRequests
    ): Promise<number> {
        const response = await this.clientCommunicator.doPost<
            FollowRequests,
            FollowCountResponse
        > (request, "/followee/count");
        const count = response.followCount;
        if (response.success) {
            if (count === undefined || count === null) {
                throw new Error(`Failed to return number of followees`);
            }
        } else {
            console.error(response);
            throw new Error(response.message ?? undefined);
        }
        return count
    }
    public async getFollowersCount(
        request: FollowRequests
    ): Promise<number> {
        const response = await this.clientCommunicator.doPost<
            FollowRequests,
            FollowCountResponse
        > (request, "/follower/count");
        const count = response.followCount;
        if (response.success) {
            if (count === undefined || count === null) {
                throw new Error(`Failed to return number of followers`);
            }
        } else {
            console.error(response);
            throw new Error(response.message ?? undefined);
        }
        return count
    }
    public async follow(
        request: FollowRequests
    ): Promise<[followerCount: number, followeeCount: number]> {
        const response = await this.clientCommunicator.doPost<
            FollowRequests,
            ChangeFollowStatusResponse
        >(request, "/follow")
        const [followers, followees] = [response.followerCount, response.followeeCount]
        if (response.success) {
            if (followees == null || followers == null) {
                throw new Error(`Some error with returning followers or followees`);
            }
        } else {
            console.error(response);
            throw new Error(response.message ?? undefined);
        }
        return [followers, followees];
    }
    public async unfollow(
        request: FollowRequests
    ): Promise<[followerCount: number, followeeCount: number]> {
        const response = await this.clientCommunicator.doPost<
            FollowRequests,
            ChangeFollowStatusResponse
        >(request, "/unfollow")
        const [followers, followees] = [response.followerCount, response.followeeCount]
        if (response.success) {
            if (followees == null || followers == null) {
                throw new Error(`Some error with returning followers or followees`);
            }
        } else {
            console.error(response);
            throw new Error(response.message ?? undefined);
        }
        return [followers, followees];
    }

    //STATUS FUNCTIONS
    public async getMoreStories(
        request: PagedUserItemRequest<StatusDTO>
    ): Promise<[Status[], boolean]> {
        const response = await this.clientCommunicator.doPost<
        PagedUserItemRequest<StatusDTO>,
        PagedUserItemResponse<StatusDTO>
        >(request, "/story");
        const items: Status[] | null =
        response.success && response.items
            ? response.items.map((dto) => Status.fromDTO(dto) as Status)
            : null;

        if (response.success) {
            if (items == null) {
                throw new Error(`No stories found`);
            } else {
                return [items, response.hasMore];
            }
        } else {
            console.error(response);
            throw new Error(response.message ?? undefined);
        }
    }
    public async getMoreFeedItems(
        request: PagedUserItemRequest<StatusDTO>
    ): Promise<[Status[], boolean]> {
        const response = await this.clientCommunicator.doPost<
        PagedUserItemRequest<StatusDTO>,
        PagedUserItemResponse<StatusDTO>
        >(request, "/feed");
        const items: Status[] | null =
        response.success && response.items
            ? response.items.map((dto) => Status.fromDTO(dto) as Status)
            : null;
        
        if (response.success) {
            if (items == null) {
                throw new Error(`No feed items found`);
            } else {
                return [items, response.hasMore];
            }
        } else {
            console.error(response);
            throw new Error(response.message ?? undefined);
        }
    }
    public async postStatus(
        request: PostStatusRequest
    ): Promise<void> {
        const response = await this.clientCommunicator.doPost<
            PostStatusRequest,
            TweeterResponse
        >(request, "/status");

        if (!response.success) {
            console.error(response);
            throw new Error(response.message ?? undefined);
        }
    }

    //USER FUNCTIONS
    public async getUser(
        request: GetUserRequest
    ): Promise<User | null> {
        const response = await this.clientCommunicator.doPost<
            GetUserRequest,
            GetUserResponse
        >(request, "/user");
        const user: User | null =
        response.success && response.user
            ? User.fromDTO(response.user) as User
            : null;
        if (!response.success) {
            console.error(response);
            throw new Error(response.message ?? undefined);
        } else {
            return user;
        }
    }
    public async login(
        request: LoginRequest
    ): Promise<[User, AuthToken]> {
        const response = await this.clientCommunicator.doPost<
            LoginRequest,
            AuthenticationResponse
        >(request, "/login")
        if (!response.success) {
            console.error(response);
            throw new Error(response.message ?? "Login failed");
        }

        if (!response.user || !response.authToken) {
            throw new Error("Missing user or auth token");
        }
        const user = User.fromDTO(response.user) as User;
        const auth = new AuthToken(response.authToken, Date.now());
        return [user, auth];
    }
    public async register(
        request: RegisterRequest
    ) : Promise<[User, AuthToken]>
    {
        const response = await this.clientCommunicator.doPost<
            RegisterRequest,
            AuthenticationResponse
        >(request, "/register")
        if (!response.success) {
            console.error(response);
            throw new Error(response.message ?? "Register failed");
        }

        if (!response.user || !response.authToken) {
            throw new Error("Missing user or auth token");
        }
        const user = User.fromDTO(response.user) as User;
        const auth = new AuthToken(response.authToken, Date.now());

        return [user, auth];
    }
    public async logout(
        request: TokenRequest
    ): Promise<void> {
        const response = await this.clientCommunicator.doPost<
        TokenRequest,
        TweeterResponse
        >(request, "/logout");

        if (!response.success) {
            console.error(response);
            throw new Error(response.message ?? "Logout Failed");
        }
    }
}