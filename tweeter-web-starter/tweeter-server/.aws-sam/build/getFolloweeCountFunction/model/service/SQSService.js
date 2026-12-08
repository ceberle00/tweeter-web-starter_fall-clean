"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SQSService = void 0;
const client_sqs_1 = require("@aws-sdk/client-sqs");
class SQSService {
    client = new client_sqs_1.SQSClient({
        region: "us-east-2"
    });
    async sendMessage(queueURL, message) {
        const command = new client_sqs_1.SendMessageCommand({
            QueueUrl: queueURL,
            MessageBody: JSON.stringify(message)
        });
        const response = await this.client.send(command);
        console.log(response);
    }
}
exports.SQSService = SQSService;
