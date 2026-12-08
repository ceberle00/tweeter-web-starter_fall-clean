import { Status } from "tweeter-shared";
import { UserDAO } from "../dao/classes/UserDAO";
import { FeedDAO } from "../dao/classes/FeedDAO";

async function main() {
    const dao = new UserDAO();
    const feedDao = new FeedDAO();

    const user = await dao.getUserByAlias("@Snow")
    if (!user) {
        throw new Error("Snow White user not found");
    }
    const status = new Status("This is a test post from Snow White, with 30 people", user, Date.now())

    const followerAliases = Array.from(
        { length: 30 },
        (_, i) => `@donald${i + 1}`
    );

    console.log("Calling addFeedItems...")
    await feedDao.addFeedItems(followerAliases, status)
    console.log("After call")
    
}

main();