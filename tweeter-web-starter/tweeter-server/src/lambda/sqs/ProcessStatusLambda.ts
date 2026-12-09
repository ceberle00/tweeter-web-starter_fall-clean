import type { SQSEvent } from "aws-lambda";
import { ProcessStatusService } from "../../model/service/ProcessStatusService";
import { DAOFactory } from "../../dao/classes/DAOFactory";
export const handler = async (event: SQSEvent) : Promise<void> =>
{
    const factory = new DAOFactory()
    const server = new ProcessStatusService(factory);
    for (const record of event.Records)
    {
        const body = JSON.parse(record.body);
        const alias = body.authorAlias
        const status = body.status
        try {
            await server.processStatus(status, alias);
        } catch (error) {
            throw new Error(`Error in lambda: ${error}`)
        }

    }
}