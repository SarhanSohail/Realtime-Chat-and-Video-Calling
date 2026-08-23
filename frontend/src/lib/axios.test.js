import { describe, it, expect, beforeEach } from "vitest";
import { axiosInstance } from "./axios";
import { queryClient } from "./queryClient";

const fakeUser = { user: { _id: "1", fullName: "Jane" } };

function getResponseErrorHandler() {
  // axios stores registered interceptors internally; reaching in here lets
  // us exercise the exact handler that runs on every real request without
  // needing a live server or a mocking library.
  const handlers = axiosInstance.interceptors.response.handlers;
  return handlers[handlers.length - 1].rejected;
}

describe("axios 401 interceptor", () => {
  beforeEach(() => {
    queryClient.setQueryData(["authUser"], fakeUser);
  });

  it("clears the cached authUser when a request comes back 401", async () => {
    const rejectedHandler = getResponseErrorHandler();

    await expect(rejectedHandler({ response: { status: 401 } })).rejects.toBeTruthy();

    expect(queryClient.getQueryData(["authUser"])).toBeNull();
  });

  it("leaves the cached authUser alone for other error codes", async () => {
    const rejectedHandler = getResponseErrorHandler();

    await expect(rejectedHandler({ response: { status: 500 } })).rejects.toBeTruthy();

    expect(queryClient.getQueryData(["authUser"])).toEqual(fakeUser);
  });
});
