/**
 * @jest-environment node
 */
//chat said to include whats above
import { instance, mock, verify, when } from "@typestrong/ts-mockito";
import { UserService } from "../src/model.service/UserService";
import { PostStatusPresenter, PostStatusView } from "../src/presenter/PostStatusPresenter";
import { StatusService } from "../src/model.service/StatusService";

describe("Successfully Post Status", () => {
    it("logs in, posts a status, and retrieves it", async () => {
        const userService = new UserService();

        const [user, authToken] = await userService.login(
            "two",
            "password"
        );
        expect(user).toBeDefined();
        expect(authToken).toBeDefined();

        //onto post stuff
        const mockView = mock<PostStatusView>();
        when(
            mockView.displayInfoMessage("Posting status...", 0)
        ).thenReturn("test-toast-id");
        const presenter = new PostStatusPresenter(instance(mockView));

        const post = `Integration test post ${Date.now()}`;
        const beforePost = Date.now();

        await presenter.submitPost(post, user, authToken);
        const afterPost = Date.now();
        verify(mockView.displayInfoMessage("Successfully Posted!", 2000)).once();

        const statusService = new StatusService();

        const [statuses, hasMorePages] = await statusService.loadMoreStoryItems(authToken, user.alias, 10, null);

        const postedStatus = statuses.find(status => status.post === post);

        expect(postedStatus).toBeDefined();

        //make sure the post is the post:
        expect(postedStatus!.post).toBe(post);
        expect(postedStatus!.user.alias).toBe(user.alias);
        expect(postedStatus!.user.firstName).toBe(user.firstName);
        expect(postedStatus!.user.lastName).toBe(user.lastName);
        expect(postedStatus!.user.imageUrl).toBe(user.imageUrl);

        //time stuff, suggested by chat
        expect(postedStatus!.timestamp).toBeGreaterThanOrEqual(beforePost);
        expect(postedStatus!.timestamp).toBeLessThanOrEqual(afterPost);
    }, 30000);
})