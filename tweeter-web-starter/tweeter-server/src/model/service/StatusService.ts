import { Status, StatusDTO, UserDTO } from "tweeter-shared";
import { Service } from "./Service";
import { DAOFactoryInterface } from "../../dao/interface/DAOFactoryInterface";
import { AuthorizationService } from "./AuthorizationService";
import { FeedDAOInterface } from "../../dao/interface/FeedDAOInterface";
import { StoryDAOInterface } from "../../dao/interface/StoryDAOInterface";
import { FollowDAOInterface } from "../../dao/interface/FollowDAOInterface";
import { SQSService } from "./SQSService";

export class StatusService implements Service
{
    private authService : AuthorizationService
    private followDAO: FollowDAOInterface;
    private feedDAO : FeedDAOInterface
    private storyDAO : StoryDAOInterface
    private SQSService : SQSService;

    constructor(factory: DAOFactoryInterface) {
        this.feedDAO = factory.getFeedDAO();
        this.storyDAO = factory.getStoryDAO();
        this.followDAO = factory.getFollowDAO();
        this.authService = new AuthorizationService(factory)
        this.SQSService = new SQSService();
    }

    public async loadMoreStoryItems (
        authToken: string,
        userAlias: string,
        pageSize: number,
        lastItem: StatusDTO | null
    ): Promise<[StatusDTO[], boolean]> {
        await this.authService.validateAuth(authToken);
        const results = await this.storyDAO.getMoreStoryItems(userAlias, pageSize, Status.fromDTO(lastItem));
        const [items, hasMore] = results;
        return [items.map(item => item.DTO), hasMore];
    };

    public async loadMoreFeedItems  (
        authToken: string,
        userAlias: string,
        pageSize: number,
        lastItem: StatusDTO | null
    ): Promise<[StatusDTO[], boolean]> {
        await this.authService.validateAuth(authToken);
        const results = await this.feedDAO.getMoreFeedItems(userAlias, pageSize, Status.fromDTO(lastItem));
        const [items, hasMore] = results;

        return [items.map(item => item.DTO), hasMore];
    };

    public async postStatus (
        authToken: string,
        newStatus: StatusDTO,
    ): Promise<void> {
        const authenticatedAlias = await this.authService.validateAuth(authToken);

        const status = Status.fromDTO(newStatus);

        if (!status) {
            throw new Error("[Bad Request] Invalid status");
        }
        if (status.user.alias !== authenticatedAlias) {
            throw new Error("[Unauthorized] Invalid status author");
        }
        await this.storyDAO.createStatus(status!); //keep up until here?


        let hasMore = true;
        let lastItem: UserDTO | null = null;
        const message =
        {
            status: newStatus,
            authorAlias: status.user.alias
        }
        const queueURL = process.env.STATUS_QUEUE_URL;
        if (!queueURL) {
            throw new Error("STATUS_QUEUE_URL is not configured");
        }
        await this.SQSService.sendMessage(queueURL, message);
        `while (hasMore) {
            const [followers, hasMorePages] = await this.followDAO.getPageOfFollowers(status.user.alias, 25, lastItem);
            
            for (const follower of followers) {
                await this.feedDAO.addFeedItem(follower.alias, status);
            }

            if (followers.length === 0) {
                break;
            }

            hasMore = hasMorePages;
            lastItem = followers[followers.length - 1];
        }`
    };

}