export class DbFollow {
    private _followerAlias: string;
    private _followeeAlias: string;

    public constructor(followerAlias: string, followeeAlias: string) {
        this._followerAlias = followerAlias;
        this._followeeAlias = followeeAlias;
    }

    get followeeAlias(): string {
        return this._followeeAlias;
    }

    set followeeAlias(value: string) {
        this._followeeAlias = value;
    }

    get followerAlias(): string {
        return this._followerAlias;
    }

    set followerAlias(value: string) {
        this._followerAlias = value;
    }
}