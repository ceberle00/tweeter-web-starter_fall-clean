import { Service } from './Service';
import { DAOFactoryInterface } from "../../dao/interface/DAOFactoryInterface";
import { FollowDAOInterface } from "../../dao/interface/FollowDAOInterface";
import { SQSService } from "./SQSService";
import { StatusDTO } from "tweeter-shared";

export class ProcessStatusService implements Service
{
    private followDAO: FollowDAOInterface;
    private sqsService : SQSService;
    constructor(factory : DAOFactoryInterface)
    {
        this.followDAO = factory.getFollowDAO();
        this.sqsService = new SQSService();
    }
    async processStatus(status: StatusDTO, authorAlias: string): Promise<void> {
        const queueURL = process.env.FEED_QUEUE_URL;
        if (!queueURL) {
            throw new Error("FEED_QUEUE_URL is not configured");
        }
        let hasMore = true;
        let lastFollowerAlias : string | null = null;
        const pagesize = 500;
        const groupsize = 25;
        while (hasMore) {
            const [aliases, hasMorePages] = await this.followDAO.getPageOfFollowerAliases(authorAlias, pagesize, lastFollowerAlias)
            hasMore = hasMorePages
            if (aliases.length === 0) {
                break;
            }
            for (let i = 0; i < aliases.length; i+= groupsize) {
                const batch = aliases.slice(i, i + groupsize);
                const message = {
                    status: status,
                    followerAliases: batch
                }
                try {
                    await this.sqsService.sendMessage(queueURL, message)
                } catch (error) {
                    throw new Error(`Failed to send message ${error}`)
                }
                
            }
            lastFollowerAlias = aliases[aliases.length - 1];
        }
    }
}