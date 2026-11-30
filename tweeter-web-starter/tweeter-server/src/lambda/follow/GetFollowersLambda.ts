import { PagedUserItemRequest, PagedUserItemResponse, UserDTO } from "tweeter-shared";
import { FollowService } from "../../model/service/FollowService";
import { DAOFactory } from "../../dao/classes/DAOFactory";

export const handler = async (request: PagedUserItemRequest<UserDTO>) : Promise<PagedUserItemResponse<UserDTO>> => {
    const factory = new DAOFactory()
    const followService = new FollowService(factory);
    const [items, hasMore] = await followService.loadMoreFollowers(request.token, request.userAlias, request.pageSize, request.lastItem);

    return {
        success: true,
        message: null,
        items: items,
        hasMore: hasMore
    }
}