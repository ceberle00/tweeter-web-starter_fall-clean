"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const SQSService_1 = require("../model/service/SQSService");
async function main() {
    const service = new SQSService_1.SQSService();
    const url = "https://sqs.us-east-2.amazonaws.com/365117798510/tweeter-status-queue";
    const message = {
        text: "testing message now",
        timestamp: Date.now()
    };
    await service.sendMessage(url, message);
    console.log("Success?");
}
main();
