declare global {
    namespace Express {
        interface Request {
            user?: {
                user_id: string,
                email: string,
                username: string,
                loggedIn: number
            }
        }
    }
}

export {};