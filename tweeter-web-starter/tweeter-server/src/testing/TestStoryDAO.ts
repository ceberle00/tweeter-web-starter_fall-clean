import { Status, User } from "tweeter-shared";
import { StoryDAO } from ".././dao/classes/StoryDAO";

async function testCreateStatus(dao : StoryDAO) {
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

    await dao.createStatus(status1);
    await dao.createStatus(status2);
    await dao.createStatus(status3);
    console.log("Statuses added!");
}
async function testGetMoreStoryItems(dao: StoryDAO) {
    const [statuses, hasMore] =
        await dao.getMoreStoryItems("@john", 2, null);

    console.log("First page:", statuses);
    console.log("Has more:", hasMore);

    if (hasMore && statuses.length > 0) {
        const lastItem = statuses[statuses.length - 1];

        const [nextStatuses, nextHasMore] =
            await dao.getMoreStoryItems(
                "@john",
                2,
                lastItem
            );

        console.log("Second page:", nextStatuses);
        console.log("Has more:", nextHasMore);
    }
}
async function main()
{
    const dao = new StoryDAO();
    await testCreateStatus(dao);
    await testGetMoreStoryItems(dao);
}

main().catch(console.error);