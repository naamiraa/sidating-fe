export interface Post {
    id: string;
    userProfileId: string;
    imageUrl: string;
    caption: string;
    createdAt: Date;
    likes: string[];
    userName?: string
    deletedAt?: string | null
}

export interface PostRequest {
    id?: string
    userProfileId?: string;
    imageUrl: string;
    caption: string;
}


