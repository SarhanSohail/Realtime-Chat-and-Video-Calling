import { axiosInstance } from "./axios";

export async function signup(signupData) {
  const res = await axiosInstance.post("/auth/signup", signupData);
  return res.data;
}

export async function login(loginData) {
  const res = await axiosInstance.post("/auth/login", loginData);
  return res.data;
}

export async function logout() {
  const res = await axiosInstance.post("/auth/logout");
  return res.data;
}

export async function getAuthUser() {
  try {
    const res = await axiosInstance.get("/auth/me");
    return res.data;
  } catch (error) {
    // Not authenticated is an expected state, not a hard error
    if (error.response?.status === 401) return null;
    throw error;
  }
}

export async function completeOnboarding(onboardingData) {
  const res = await axiosInstance.post("/auth/onboarding", onboardingData);
  return res.data;
}

export async function updateProfile(profileData) {
  const res = await axiosInstance.put("/auth/profile", profileData);
  return res.data;
}

export async function getRecommendedUsers() {
  const res = await axiosInstance.get("/users");
  return res.data;
}

export async function getUserProfile(userId) {
  const res = await axiosInstance.get(`/users/${userId}`);
  return res.data;
}

export async function getMyFriends() {
  const res = await axiosInstance.get("/users/friends");
  return res.data;
}

export async function sendFriendRequest(userId) {
  const res = await axiosInstance.post(`/users/friend-request/${userId}`);
  return res.data;
}

export async function acceptFriendRequest(requestId) {
  const res = await axiosInstance.put(`/users/friend-request/${requestId}/accept`);
  return res.data;
}

export async function getFriendRequests() {
  const res = await axiosInstance.get("/users/friend-requests");
  return res.data;
}

export async function getOutgoingFriendRequests() {
  const res = await axiosInstance.get("/users/outgoing-friend-requests");
  return res.data;
}

export async function getStreamToken() {
  const res = await axiosInstance.get("/chat/token");
  return res.data;
}

export async function getFeedPosts(page = 1) {
  const res = await axiosInstance.get(`/posts?page=${page}`);
  return res.data;
}

export async function createPost(postData) {
  const res = await axiosInstance.post("/posts", postData);
  return res.data;
}

export async function deletePost(postId) {
  const res = await axiosInstance.delete(`/posts/${postId}`);
  return res.data;
}

export async function togglePostLike(postId) {
  const res = await axiosInstance.post(`/posts/${postId}/like`);
  return res.data;
}

export async function addPostComment(postId, text) {
  const res = await axiosInstance.post(`/posts/${postId}/comments`, { text });
  return res.data;
}

export async function deletePostComment(postId, commentId) {
  const res = await axiosInstance.delete(`/posts/${postId}/comments/${commentId}`);
  return res.data;
}
