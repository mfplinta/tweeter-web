import {LogoutRequest, VoidResponse} from "tweeter-shared";
import {UserService} from "../model/service/UserService";
import {DB_BACKEND, performErrorReportingOperation} from "./Common";

export let handler = async (event: JSON): Promise<VoidResponse> => {
    const request = LogoutRequest.fromJson(event);

    return await performErrorReportingOperation(async () => {
        await new UserService(DB_BACKEND).logout(request.authToken);
        return new VoidResponse(true);
    });
}