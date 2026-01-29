import {AuthToken} from "tweeter-shared";

export class DbAuthToken extends AuthToken {
    private _alias: string;

    public constructor(authToken: string, timestamp: number, alias: string) {
        super(authToken, timestamp);
        this._alias = alias;
    }

    get alias(): string {
        return this._alias;
    }

    set alias(value: string) {
        this._alias = value;
    }
}