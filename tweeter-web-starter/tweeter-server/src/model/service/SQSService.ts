import { Service } from "./Service";
import { SQSClient, SendMessageCommand } from "@aws-sdk/client-sqs";

export class SQSService implements Service
{
    private readonly client = new SQSClient({
        region: "us-east-2"
    });

    async sendMessage(queueURL : string, message: object) : Promise<void>
    {
        const command = new SendMessageCommand({
            QueueUrl: queueURL,
            MessageBody: JSON.stringify(message)
        })
        const response = await this.client.send(command)
        console.log(response)
    }

}