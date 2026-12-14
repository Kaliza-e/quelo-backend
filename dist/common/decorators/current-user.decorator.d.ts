export interface AuthUser {
    id: number;
    email: string;
    role: string;
    firstName?: string | null;
    lastName?: string | null;
    username?: string | null;
    phoneNumber?: string | null;
}
export declare const CurrentUser: (...dataOrPipes: unknown[]) => ParameterDecorator;
