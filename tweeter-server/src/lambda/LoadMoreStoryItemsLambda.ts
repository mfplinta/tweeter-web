import {
    LoadMoreStatusItemsRequest, LoadMoreStatusItemsResponse, Status
} from "tweeter-shared";
import {StatusService} from "../model/service/StatusService";
import {DB_BACKEND, performErrorReportingOperation} from "./Common";

export let handler = async (event: JSON): Promise<LoadMoreStatusItemsResponse> => {
    const request = LoadMoreStatusItemsRequest.fromJson(event);

    return await performErrorReportingOperation(async () => {
        return new LoadMoreStatusItemsResponse(true, ...(await new StatusService(DB_BACKEND).loadMoreStoryItems(request.authToken, request.user, request.pageSize, request.lastItem)));
    });
}