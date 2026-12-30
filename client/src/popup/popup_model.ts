export type AlertType = {
    message: string;
}

export type MessageState = {
    message: string | null;
    setMessage: (message: string | null) => void;

    resetMessageState: () => void;
}