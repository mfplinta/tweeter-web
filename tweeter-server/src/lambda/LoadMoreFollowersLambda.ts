import {
    LoadMoreUserItemsRequest, LoadMoreUserItemsResponse
} from "tweeter-shared";
import {FollowService} from "../model/service/FollowService";
import {DB_BACKEND, performErrorReportingOperation} from "./Common";

export let handler = async (event: JSON): Promise<LoadMoreUserItemsResponse> => {
    const request = LoadMoreUserItemsRequest.fromJson(event);

    return await performErrorReportingOperation(async () => {
        return new LoadMoreUserItemsResponse(true, ...(await new FollowService(DB_BACKEND).loadMoreFollowers(request.authToken, request.user, request.pageSize, request.lastItem)));
    });
}