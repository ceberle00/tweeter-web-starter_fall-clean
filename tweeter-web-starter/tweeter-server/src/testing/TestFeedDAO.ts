import { Status, User } from "tweeter-shared";
import { FeedDAO } from ".././dao/classes/FeedDAO";

async function testAddFeedItem(dao : FeedDAO) {
    const author = new User(
        "John",
        "Doe",
        "@john",
        "www.coolImage.url"
    );

    const status1 = new Status(
        "First post",
        author,
        1000
    );

    const status2 = new Status(
        "Second post",
        author,
        2000
    );

    const status3 = new Status(
        "Third post",
        author,
        3000
    );

    await dao.addFeedItem("@feedtest", status1);
    await dao.addFeedItem("@feedtest", status2);
    await dao.addFeedItem("@feedtest", status3);

    console.log("Feed items added!");
}
async function testGetMoreFeedItems(dao: FeedDAO) {
    const [statuses, hasMore] =
        await dao.getMoreFeedItems("@feedtest", 2, null);

    console.log("First page:", statuses);
    console.log("Has more:", hasMore);

    if (hasMore && statuses.length > 0) {
        const lastItem = statuses[statuses.length - 1];

        const [nextStatuses, nextHasMore] =
            await dao.getMoreFeedItems(
                "@feedtest",
                2,
                lastItem
            );

        console.log("Second page:", nextStatuses);
        console.log("Has more:", nextHasMore);
    }
}
async function main()
{
    const dao = new FeedDAO();
    await testAddFeedItem(dao);
    await testGetMoreFeedItems(dao);
}

main();