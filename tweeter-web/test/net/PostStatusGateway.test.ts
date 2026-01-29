// noinspection JSVoidFunctionReturnValueUsed

import {ServerFacade} from "../../src/net/ServerFacade";
import {
    LoadMoreStatusItemsRequest,
    LoadMoreStatusItemsResponse,
    LoginRequest,
    RegisterRequest,
    Status
} from "tweeter-shared";
import {anyNumber, instance, mock, spy, verify} from "ts-mockito";
import {PostStatusPresenter, PostStatusView} from "../../src/presenter/PostStatusPresenter";
import {v4 as uuid} from "uuid";
import 'isomorphic-fetch';

describe("PostStatusGateway", () => {
    const ALIAS = "@tester";
    const PASSWORD = "tester";

    beforeAll(async () => {
        try {
            await new ServerFacade().register(new RegisterRequest(
                "test",
                "test",
                ALIAS,
                PASSWORD,
                "AQID"
            ));

            console.log('@tester user created')
        } catch (error) {
            if ((error as Error).message.includes("already exists")) {
                console.log('@tester user already exists');
            } else {
                throw error;
            }
        }
    });

    it("sign in with a user, post a status from the user to the server, verifies that successfully posted message is displayed, and retrieve posted story", async () => {
        // Sign in with @tester
        const loginResponse = await new ServerFacade().login(new LoginRequest(ALIAS, PASSWORD));

        if (loginResponse.token == null || loginResponse.user == null) {
            throw new Error("Login failed");
        }

        // Post status by calling post status in the presenter
        const postContent = uuid().toString();

        const mockPostStatusView = mock<PostStatusView>();
        const mockPostStatusViewInstance = instance(mockPostStatusView);
        const postStatusPresenter = new PostStatusPresenter(mockPostStatusViewInstance);

        await postStatusPresenter.submitPost(postContent, loginResponse.token, loginResponse.user);

        // Check if toast was displayed
        verify(mockPostStatusView.displayInfoMessage("Status posted!", anyNumber())).once();

        // Retrieve user's story from the server to check if status was posted
        let loadStoryItemsResponse: LoadMoreStatusItemsResponse | null = null;
        let lastItem: Status | null = null;
        let postFound = false;

        do {
            loadStoryItemsResponse = await new ServerFacade().loadMoreStoryItems(new LoadMoreStatusItemsRequest(
                loginResponse.token,
                loginResponse.user,
                10,
                lastItem
            ));

            for (let statusItem of loadStoryItemsResponse.newItems) {
                if (statusItem.post === postContent && // Post content matches
                    statusItem.user.alias === ALIAS && // Alias matches
                    statusItem.timestamp != null) {    // Timestamp is defined
                    postFound = true;
                    console.log(`Post ${postContent} found`)
                    break;
                }
            }
        } while (loadStoryItemsResponse?.hasMore && !postFound);

        if (!postFound) {
            throw new Error("Post not found");
        }
    }, 25000)
})