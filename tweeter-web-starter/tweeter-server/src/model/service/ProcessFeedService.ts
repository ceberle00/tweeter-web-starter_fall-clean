import { Service } from './Service';
import { FeedDAOInterface } from "../../dao/interface/FeedDAOInterface";
import { DAOFactoryInterface } from '../../dao/interface/DAOFactoryInterface';
import { Status, StatusDTO } from 'tweeter-shared';

export class ProcessFeedService implements Service
{
    private feedDAO : FeedDAOInterface;
    
    constructor(factory : DAOFactoryInterface)
    {
        this.feedDAO = factory.getFeedDAO();
    }
    public async processFeed(status: StatusDTO, followerAliases: string[]) : Promise<void>
    {
        const actualStatus = Status.fromDTO(status);
        if (actualStatus == null) {
            throw new Error("Status is null");
        }
        try {
            await this.feedDAO.addFeedItems(followerAliases, actualStatus);
        } catch (error) {
            throw new Error(`${error}`)
        }
        
    }
}