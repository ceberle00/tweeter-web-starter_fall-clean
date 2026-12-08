"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const UserDAO_1 = require(".././dao/classes/UserDAO");
async function testUserByAlias(dao) {
    const user = await dao.getUserByAlias("@test");
    console.log("Retrieved user:");
    console.log(user);
    const missingUser = await dao.getUserByAlias("@doesnotexist");
    console.log("Missing user:");
    console.log(missingUser);
}
async function testCreateNewUser(dao) {
    const user = await dao.createNewUser("John", "Doe", "@Doe", "123", "www.coolImage.url");
    console.log("Retrieved user:");
    console.log(user);
}
async function testGetUserAndPassword(dao) {
    console.log("Create new user:");
    await testCreateNewUser(dao);
    console.log("Get user and password:");
    const result = await dao.getUserAndPassword("@john");
    if (!result) {
        console.log("result not found");
    }
    else {
        console.log(result);
    }
}
async function main() {
    const dao = new UserDAO_1.UserDAO();
    console.log("User by Alias:");
    await testUserByAlias(dao);
    await testGetUserAndPassword(dao);
}
main();
