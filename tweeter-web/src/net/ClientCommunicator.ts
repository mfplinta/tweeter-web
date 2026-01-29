import {TweeterRequest, TweeterResponse} from "tweeter-shared";

export class ClientCommunicator {
    private readonly SERVER_URL: string;

    constructor(SERVER_URL: string) {
        this.SERVER_URL = SERVER_URL;
    }

    async doPost<T extends TweeterRequest>(req: T, endpoint: string): Promise<JSON> {
        const url = this.SERVER_URL + endpoint;
        const request = {
            method: "post",
            headers: new Headers({
                "Content-type": "application/x-www-form-urlencoded; charset=UTF-8",
            }),
            body: JSON.stringify(req),
        };

        let abnormalStatusCode = true;

        try {
            const resp: Response = await fetch(url, request);
            let obj = await resp.json();
            if (resp.ok) {
                return obj;
            } else {
                abnormalStatusCode = true;
                throw new Error(obj.errorMessage);
            }

        } catch (err) {
            if (abnormalStatusCode) {
                throw err;
            }

            throw new Error(
                "Client communicator doPost failed:\n" + (err as Error).message
            );
        }
    }
}