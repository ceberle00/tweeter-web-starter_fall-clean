import { FollowDAO } from "./dao/classes/FollowDAO";
import { UserDAO } from "./dao/classes/UserDAO";

async function testFollow(dao: FollowDAO) {
    await dao.follow(
        "@john",
        "John Doe",
        "Test User",
        "@test"
    );

    console.log("John successfully followed Test!");
}

async function testIsFollower(dao: FollowDAO) {
    const isFollowing = await dao.isFollower(
        "@john",
        "@test"
    );

    console.log("Is John following Test?", isFollowing);
}

async function testGetFollowerCount(dao: FollowDAO) {
    const count = await dao.getFollowerCount("@test");

    console.log("Test's follower count:", count);
}

async function testGetFolloweeCount(dao: FollowDAO) {
    const count = await dao.getFolloweeCount("@john");

    console.log("John's followee count:", count);
}

async function testDuplicateFollow(dao: FollowDAO) {
    try {
        await dao.follow(
            "@john",
            "John Doe",
            "Test User",
            "@test"
        );

        console.log("FAIL: Duplicate follow was allowed");
    } catch (error) {
        if (error instanceof Error &&
            error.name === "ConditionalCheckFailedException") {
            console.log("PASS: Duplicate follow was rejected");
        } else {
            throw error;
        }
    }
}

async function testUnfollow(dao: FollowDAO) {
    await dao.unfollow("@john", "@test");

    console.log("John successfully unfollowed Test!");
}

async function testDuplicateUnfollow(dao: FollowDAO) {
    try {
        await dao.unfollow("@john", "@test");

        console.log("FAIL: Duplicate unfollow was allowed");
    } catch (error) {
        if (error instanceof Error &&
            error.name === "ConditionalCheckFailedException") {
            console.log("PASS: Duplicate unfollow was rejected");
        } else {
            throw error;
        }
    }
}

async function setupUsers(dao: UserDAO) {
    const users = [
        { firstName: "John", lastName: "Doe", alias: "@john" },
        { firstName: "Test", lastName: "User", alias: "@test" },
        { firstName: "Amy", lastName: "Smith", alias: "@amy" },
        { firstName: "Allen", lastName: "Jones", alias: "@allen" }
    ];

    for (const user of users) {
        const existingUser = await dao.getUserByAlias(user.alias);

        if (existingUser === null) {
            await dao.createNewUser(
                user.firstName,
                user.lastName,
                user.alias,
                "test-password-placeholder",
                "https://example.com/image.png"
            );
            console.log("Created user:", user.alias);
        } else {
            console.log("User already exists:", user.alias);
        }
    }
}

async function setupFollowRelationships(dao: FollowDAO) {

    await dao.follow("@john", "John Doe", "Test User", "@test");
    await dao.follow("@john", "John Doe", "Amy Smith", "@amy");
    await dao.follow("@john", "John Doe", "Allen Jones", "@allen");

    await dao.follow("@test", "Test User", "John Doe", "@john");
    await dao.follow("@amy", "Amy Smith", "John Doe", "@john");
    await dao.follow("@allen", "Allen Jones", "John Doe", "@john");

    console.log("Follow relationships created!");
}

async function testGetPageOfFollowers(dao: FollowDAO) {
    const [followers, hasMore] =
        await dao.getPageOfFollowers("@john", 2, null);

    console.log("First page of followers:", followers);
    console.log("Has more:", hasMore);

    if (hasMore && followers.length > 0) {
        const lastItem = followers[followers.length - 1];

        const [nextFollowers, nextHasMore] =
            await dao.getPageOfFollowers(
                "@john",
                2,
                lastItem
            );

        console.log("Second page of followers:", nextFollowers);
        console.log("Has more:", nextHasMore);
    }
}

async function testGetPageOfFollowees(dao: FollowDAO) {
    const [followees, hasMore] =
        await dao.getPageOfFollowees("@john", 2, null);

    console.log("First page of followees:", followees);
    console.log("Has more:", hasMore);

    if (hasMore && followees.length > 0) {
        const lastItem = followees[followees.length - 1];

        const [nextFollowees, nextHasMore] =
            await dao.getPageOfFollowees(
                "@john",
                2,
                lastItem
            );

        console.log("Second page of followees:", nextFollowees);
        console.log("Has more:", nextHasMore);
    }
}

async function testEmptyPages(dao: FollowDAO) {
    const [followers, hasMoreFollowers] =
        await dao.getPageOfFollowers("@doesnotexist", 2, null);

    console.log("Empty followers:", followers);
    console.log("Has more:", hasMoreFollowers);

    const [followees, hasMoreFollowees] =
        await dao.getPageOfFollowees("@doesnotexist", 2, null);

    console.log("Empty followees:", followees);
    console.log("Has more:", hasMoreFollowees);
}

async function cleanupFollowRelationships(dao: FollowDAO) {
    await dao.unfollow("@john", "@test");
    await dao.unfollow("@john", "@amy");
    await dao.unfollow("@john", "@allen");

    await dao.unfollow("@test", "@john");
    await dao.unfollow("@amy", "@john");
    await dao.unfollow("@allen", "@john");

    console.log("Test follow relationships removed!");
}

async function main() {
    const dao = new FollowDAO();
    const userDao = new UserDAO();

    console.log("\n--- Setting up relationships ---");
    await setupUsers(userDao);
    await setupFollowRelationships(dao);

    console.log("\n--- Testing followers ---");
    await testGetPageOfFollowers(dao);

    console.log("\n--- Testing followees ---");
    await testGetPageOfFollowees(dao);

    console.log("\n--- Testing counts ---");
    console.log("Follower count:", await dao.getFollowerCount("@john"));
    console.log("Followee count:", await dao.getFolloweeCount("@john"));

    console.log("\n--- Testing empty pages ---");
    await testEmptyPages(dao);

    console.log("\n--- Cleaning up ---");
    await cleanupFollowRelationships(dao);
}

main().catch(console.error);