import { Status, FakeData, StatusDTO } from "tweeter-shared";
import { Service } from "./Service";
import { AuthDAOInterface } from "../../dao/interface/AuthDAOInterface";
import { DAOFactoryInterface } from "../../dao/interface/DAOFactoryInterface";
import { S3DAOInterface } from "../../dao/interface/S3DAOInterface";
import { UserDAOInterface } from "../../dao/interface/UserDAOInterface";
import { AuthorizationService } from "./AuthorizationService";

export class StatusService implements Service
{
    private userDAO: UserDAOInterface;
    private authDAO : AuthDAOInterface;
    private authService : AuthorizationService
    private S3DAO : S3DAOInterface

    constructor(factory: DAOFactoryInterface) {
        this.userDAO = factory.getUserDAO();
        this.authDAO = factory.getAuthDAO();
        this.S3DAO = factory.getS3DAO();
        this.authService = new AuthorizationService(factory)
    }
    public async loadMoreStoryItems (
        authToken: string,
        userAlias: string,
        pageSize: number,
        lastItem: StatusDTO | null
    ): Promise<[StatusDTO[], boolean]> {
        // TODO: Replace with the result of calling server
        const [items, hasMore] = await this.getFakeData(pageSize, lastItem);
        return [items, hasMore];
    };

    public async loadMoreFeedItems  (
        authToken: string,
        userAlias: string,
        pageSize: number,
        lastItem: StatusDTO | null
    ): Promise<[StatusDTO[], boolean]> {
        // TODO: Replace with the result of calling server
        const [items, hasMore] = await this.getFakeData(pageSize, lastItem);
        return [items, hasMore];
    };

    public async postStatus (
        authToken: string,
        newStatus: StatusDTO,
    ): Promise<void> {
        // Pause so we can see the logging out message. Remove when connected to the server
        await new Promise((f) => setTimeout(f, 2000));

        // TODO: Call the server to post the status
    };

    private async getFakeData(pageSize: number, lastItem: StatusDTO | null): Promise<[StatusDTO[], boolean]> {
        const [items, hasMore] = await FakeData.instance.getPageOfStatuses(Status.fromDTO(lastItem), pageSize);
        return [items.map((status) => status.DTO), hasMore];
    }


}