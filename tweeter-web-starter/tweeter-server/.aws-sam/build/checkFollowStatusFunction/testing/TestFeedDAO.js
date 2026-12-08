"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const tweeter_shared_1 = require("tweeter-shared");
const FeedDAO_1 = require(".././dao/classes/FeedDAO");
async function testAddFeedItem(dao) {
    const author = new tweeter_shared_1.User("John", "Doe", "@john", "www.coolImage.url");
    const status1 = new tweeter_shared_1.Status("First post", author, 1000);
    const status2 = new tweeter_shared_1.Status("Second post", author, 2000);
    const status3 = new tweeter_shared_1.Status("Third post", author, 3000);
    await dao.addFeedItem("@feedtest", status1);
    await dao.addFeedItem("@feedtest", status2);
    await dao.addFeedItem("@feedtest", status3);
    console.log("Feed items added!");
}
async function testGetMoreFeedItems(dao) {
    const [statuses, hasMore] = await dao.getMoreFeedItems("@feedtest", 2, null);
    console.log("First page:", statuses);
    console.log("Has more:", hasMore);
    if (hasMore && statuses.length > 0) {
        const lastItem = statuses[statuses.length - 1];
        const [nextStatuses, nextHasMore] = await dao.getMoreFeedItems("@feedtest", 2, lastItem);
        console.log("Second page:", nextStatuses);
        console.log("Has more:", nextHasMore);
    }
}
async function main() {
    const dao = new FeedDAO_1.FeedDAO();
    await testAddFeedItem(dao);
    await testGetMoreFeedItems(dao);
}
main();
