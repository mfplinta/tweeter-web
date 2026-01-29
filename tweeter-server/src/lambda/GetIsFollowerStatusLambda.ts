import {
    GetIsFollowerRequest, GetIsFollowerResponse
} from "tweeter-shared";
import {FollowService} from "../model/service/FollowService";
import {DB_BACKEND, performErrorReportingOperation} from "./Common";

export let handler = async (event: JSON): Promise<GetIsFollowerResponse> => {
    const request = GetIsFollowerRequest.fromJson(event);

    return await performErrorReportingOperation(async () => {
        return new GetIsFollowerResponse(true, await new FollowService(DB_BACKEND).getIsFollowerStatus(request.authToken, request.user, request.selectedUser));
    });
}