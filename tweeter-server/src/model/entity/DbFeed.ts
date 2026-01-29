export class DbFeed {
    private _receiverAlias: string;
    private _timestamp: number;
    private _senderAlias: string;
    private _content: string;

    public constructor(receiverAlias: string, timestamp: number, senderAlias: string, content: string) {
        this._receiverAlias = receiverAlias;
        this._timestamp = timestamp;
        this._senderAlias = senderAlias;
        this._content = content;
    }

    get receiverAlias(): string {
        return this._receiverAlias;
    }

    set receiverAlias(value: string) {
        this._receiverAlias = value;
    }

    get timestamp(): number {
        return this._timestamp;
    }

    set timestamp(value: number) {
        this._timestamp = value;
    }

    get senderAlias(): string {
        return this._senderAlias;
    }

    set senderAlias(value: string) {
        this._senderAlias = value;
    }

    get content(): string {
        return this._content;
    }

    set content(value: string) {
        this._content = value;
    }
}