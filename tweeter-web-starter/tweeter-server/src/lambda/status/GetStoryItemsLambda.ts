import { PagedUserItemRequest, PagedUserItemResponse, StatusDTO } from "tweeter-shared";
import { StatusService } from "../../model/service/StatusService";
import { DAOFactory } from "../../dao/classes/DAOFactory";

export const handler = async (request: PagedUserItemRequest<StatusDTO>) : Promise<PagedUserItemResponse<StatusDTO>> => {
    const factory = new DAOFactory()
    const statusService = new StatusService(factory);
    const [items, hasMore] = await statusService.loadMoreStoryItems(request.token, request.userAlias, request.pageSize, request.lastItem);
    return {
        success: true,
        message: null,
        items: items,
        hasMore: hasMore
    }
}