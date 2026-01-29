import {FollowActionResponse, FollowerOperationsRequest} from "tweeter-shared";
import {FollowService} from "../model/service/FollowService";
import {DB_BACKEND, performErrorReportingOperation} from "./Common";

export let handler = async (event: JSON): Promise<FollowActionResponse> => {
    const request = FollowerOperationsRequest.fromJson(event);

    return await performErrorReportingOperation(async () => {
        return new FollowActionResponse(true, ...await new FollowService(DB_BACKEND).unfollow(request.authToken, request.user));
    });
};