import type { SQSEvent } from "aws-lambda";
export const handler = async (event: SQSEvent) : Promise<void> =>
{
    for (const record of event.Records)
    {
        const body = JSON.parse(record.body);
        const alias = body.authorAlias
        const status = body.status

        
    }
}