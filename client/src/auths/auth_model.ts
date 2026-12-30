export type AuthResponse = {
    name: string;
    id: string;
    createdAt: Date;
    email: string;
    image?: string | null | undefined;
    description: string;
    image_public_id: string;
}

export type User = {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    email: string;
    emailVerified: boolean;
    name: string;
    image?: string | null | undefined;
    description: string;
    image_public_id: string;
    image_filename: string;
    image_filetype: string;
    image_resource_type: string;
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