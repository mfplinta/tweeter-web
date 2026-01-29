import {ClientCommunicator} from "./ClientCommunicator";
import {
    AuthenticateResponse, FollowActionResponse,
    FollowerOperationsRequest,
    GetFollowCountResponse,
    GetIsFollowerRequest,
    GetIsFollowerResponse,
    LoadMoreStatusItemsRequest,
    LoadMoreStatusItemsResponse,
    LoadMoreUserItemsRequest,
    LoadMoreUserItemsResponse,
    LoginRequest,
    PostStatusRequest,
    RegisterRequest,
    VoidResponse
} from "tweeter-shared";
import {GetUserRequest, LogoutRequest} from "tweeter-shared/dist/model/net/Request";
import {GetUserResponse} from "tweeter-shared/dist/model/net/Response";

export class ServerFacade {
    private SERVER_URL = "https://nipw954vrf.execute-api.us-east-2.amazonaws.com/dev";

    private clientCommunicator = new ClientCommunicator(this.SERVER_URL);

    async login(request: LoginRequest): Promise<AuthenticateResponse> {
        return AuthenticateResponse.fromJson(await this.clientCommunicator.doPost(request, "/service/login"));
    }

    async register(request: RegisterRequest): Promise<AuthenticateResponse> {
        return AuthenticateResponse.fromJson(await this.clientCommunicator.doPost(request, "/service/register"));
    }

    async logout(request: LogoutRequest): Promise<VoidResponse> {
        return VoidResponse.fromJson(await this.clientCommunicator.doPost(request, "/service/logout"));
    }

    async getUser(request: GetUserRequest): Promise<GetUserResponse> {
        return GetUserResponse.fromJson(await this.clientCommunicator.doPost(request, "/service/getuser"));
    }

    async loadMoreStoryItems(request: LoadMoreStatusItemsRequest): Promise<LoadMoreStatusItemsResponse> {
        return LoadMoreStatusItemsResponse.fromJson(await this.clientCommunicator.doPost(request, "/service/loadmorestoryitems"));
    }

    async loadMoreFeedItems(request: LoadMoreStatusItemsRequest): Promise<LoadMoreStatusItemsResponse> {
        return LoadMoreStatusItemsResponse.fromJson(await this.clientCommunicator.doPost(request, "/service/loadmorefeeditems"));
    }

    async postStatus(request: PostStatusRequest): Promise<VoidResponse> {
        return VoidResponse.fromJson(await this.clientCommunicator.doPost(request, "/service/poststatus"));
    }

    async loadMoreFollowers(request: LoadMoreUserItemsRequest): Promise<LoadMoreUserItemsResponse> {
        return LoadMoreUserItemsResponse.fromJson(await this.clientCommunicator.doPost(request, "/service/loadmorefollowers"));
    }

    async loadMoreFollowees(request: LoadMoreUserItemsRequest): Promise<LoadMoreUserItemsResponse> {
        return LoadMoreUserItemsResponse.fromJson(await this.clientCommunicator.doPost(request, "/service/loadmorefollowees"));
    }

    async getIsFollowerStatus(request: GetIsFollowerRequest): Promise<GetIsFollowerResponse> {
        return GetIsFollowerResponse.fromJson(await this.clientCommunicator.doPost(request, "/service/getisfollowerstatus"));
    }

    async getFollowersCount(request: FollowerOperationsRequest): Promise<GetFollowCountResponse> {
        return GetFollowCountResponse.fromJson(await this.clientCommunicator.doPost(request, "/service/getfollowerscount"));
    }

    async getFolloweesCount(request: FollowerOperationsRequest): Promise<GetFollowCountResponse> {
        return GetFollowCountResponse.fromJson(await this.clientCommunicator.doPost(request, "/service/getfolloweescount"));
    }

    async follow(request: FollowerOperationsRequest): Promise<FollowActionResponse> {
        return FollowActionResponse.fromJson(await this.clientCommunicator.doPost(request, "/service/follow"));
    }

    async unfollow(request: FollowerOperationsRequest): Promise<FollowActionResponse> {
        return FollowActionResponse.fromJson(await this.clientCommunicator.doPost(request, "/service/unfollow"));
    }
}