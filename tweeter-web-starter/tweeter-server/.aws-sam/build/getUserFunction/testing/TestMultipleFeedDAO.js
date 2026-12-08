"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const tweeter_shared_1 = require("tweeter-shared");
const UserDAO_1 = require("../dao/classes/UserDAO");
const FeedDAO_1 = require("../dao/classes/FeedDAO");
async function main() {
    const dao = new UserDAO_1.UserDAO();
    const feedDao = new FeedDAO_1.FeedDAO();
    const user = await dao.getUserByAlias("@Snow");
    if (!user) {
        throw new Error("Snow White user not found");
    }
    const status = new tweeter_shared_1.Status("This is a test post from Snow White, with 30 people", user, Date.now());
    const followerAliases = Array.from({ length: 30 }, (_, i) => `@donald${i + 1}`);
    console.log("Calling addFeedItems...");
    await feedDao.addFeedItems(followerAliases, status);
    console.log("After call");
}
main();
