"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const tweeter_shared_1 = require("tweeter-shared");
const StoryDAO_1 = require(".././dao/classes/StoryDAO");
async function testCreateStatus(dao) {
    const author = new tweeter_shared_1.User("John", "Doe", "@john", "www.coolImage.url");
    const status1 = new tweeter_shared_1.Status("First post", author, 1000);
    const status2 = new tweeter_shared_1.Status("Second post", author, 2000);
    const status3 = new tweeter_shared_1.Status("Third post", author, 3000);
    await dao.createStatus(status1);
    await dao.createStatus(status2);
    await dao.createStatus(status3);
    console.log("Statuses added!");
}
async function testGetMoreStoryItems(dao) {
    const [statuses, hasMore] = await dao.getMoreStoryItems("@john", 2, null);
    console.log("First page:", statuses);
    console.log("Has more:", hasMore);
    if (hasMore && statuses.length > 0) {
        const lastItem = statuses[statuses.length - 1];
        const [nextStatuses, nextHasMore] = await dao.getMoreStoryItems("@john", 2, lastItem);
        console.log("Second page:", nextStatuses);
        console.log("Has more:", nextHasMore);
    }
}
async function main() {
    const dao = new StoryDAO_1.StoryDAO();
    await testCreateStatus(dao);
    await testGetMoreStoryItems(dao);
}
main().catch(console.error);
