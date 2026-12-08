import { UserDAO } from ".././dao/classes/UserDAO";


async function testUserByAlias(dao : UserDAO) {

    const user = await dao.getUserByAlias("@test");

    console.log("Retrieved user:");
    console.log(user);

    const missingUser = await dao.getUserByAlias("@doesnotexist");

    console.log("Missing user:");
    console.log(missingUser);
}
async function testCreateNewUser(dao : UserDAO) {
    const user = await dao.createNewUser("John", "Doe", "@Doe", "123", "www.coolImage.url")

    console.log("Retrieved user:");
    console.log(user);
}
async function testGetUserAndPassword(dao : UserDAO) {
    console.log("Create new user:")
    await testCreateNewUser(dao);
    
    console.log("Get user and password:")
    const result = await dao.getUserAndPassword("@john")
    if (!result) {
        console.log("result not found")
    }
    else {
        console.log(result)
    }

}
async function main() {
    const dao = new UserDAO();

    console.log("User by Alias:")
    await testUserByAlias(dao);

    await testGetUserAndPassword(dao);
}

main();