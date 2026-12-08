import { SQSService } from "../model/service/SQSService";

async function main() {
    const service = new SQSService();

    const url = "https://sqs.us-east-2.amazonaws.com/365117798510/tweeter-status-queue"
    const message = {
        text: "testing message now",
        timestamp: Date.now()
    };

    await service.sendMessage(url, message);
    console.log("Success?")
}
main();