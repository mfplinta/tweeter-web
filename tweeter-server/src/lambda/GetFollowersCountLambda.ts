import {FollowerOperationsRequest, GetFollowCountResponse} from "tweeter-shared";
import {FollowService} from "../model/service/FollowService";
import {DB_BACKEND, performErrorReportingOperation} from "./Common";

export let handler = async (event: JSON): Promise<GetFollowCountResponse> => {
    const request = FollowerOperationsRequest.fromJson(event);

    return await performErrorReportingOperation(async () => {
        return new GetFollowCountResponse(true, await new FollowService(DB_BACKEND).getFollowersCount(request.authToken, request.user));
    });
}