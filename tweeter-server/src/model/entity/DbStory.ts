export class DbStory {
    private _senderAlias: string;
    private _timestamp: number;
    private _content: string;

    public constructor(senderAlias: string, timestamp: number, content: string) {
        this._senderAlias = senderAlias;
        this._timestamp = timestamp;
        this._content = content;
    }

    get senderAlias(): string {
        return this._senderAlias;
    }

    set senderAlias(value: string) {
        this._senderAlias = value;
    }

    get timestamp(): number {
        return this._timestamp;
    }

    set timestamp(value: number) {
        this._timestamp = value;
    }

    get content(): string {
        return this._content;
    }

    set content(value: string) {
        this._content = value;
    }
}