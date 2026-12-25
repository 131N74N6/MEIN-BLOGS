export type AuthResponse = {
    id: string;
    created_at: Date;
    description: string;
    email: string;
    user_profile_picture: {
        public_id: string;
        url: string | null | undefined;
    };
    username: string;
}

export type SignInInput = {
    emailForSignIn: string;
    setEmailForSignIn: (emailForSignIn: string) => void;

    passwordForSignIn: string;
    setPasswordForSignIn: (passwordForSignIn: string) => void;

    showPasswordForSignIn: boolean;
    setShowPasswordForSignIn: (showPasswordForSignIn: boolean) => void;

    resetSignInInput: () => void;
}

export type SignUpInput = {
    emailForSignUp: string;
    setEmailForSignUp: (emailForSignUp: string) => void;

    passwordForSignUp: string;
    setPasswordForSignUp: (passwordForSignUp: string) => void;

    showPasswordForSignUp: boolean;
    setShowPasswordForSignUp: (showPasswordForSignUp: boolean) => void;

    usernameForSignUp: string;
    setUsernameForSignUp: (usernameForSignUp: string) => void;

    resetSignUpInput: () => void;
}

export type AuthUnion = SignInInput & SignUpInput;