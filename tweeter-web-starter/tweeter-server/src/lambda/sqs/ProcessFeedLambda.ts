import type { SQSEvent } from "aws-lambda";
import { DAOFactory } from "../../dao/classes/DAOFactory";
import { ProcessFeedService } from "../../model/service/ProcessFeedService";

export const handler = async (event: SQSEvent) : Promise<void> =>
{
    const factory = new DAOFactory();
    const server = new ProcessFeedService(factory);
    for (const record of event.Records)
    {

        const body = JSON.parse(record.body);
        const followerAliases = body.followerAliases
        const status = body.status
        try {
            await server.processFeed(status, followerAliases);
        }catch (error){
            throw new Error(`${error}`);
        }
    }
}